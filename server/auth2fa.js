import crypto from 'crypto';
import { dbQuery } from './db/pool.js';

const SESSION_COOKIE_NAME = 'sbs_group_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8h

const loginAttempts = new Map();
const MAX_ATTEMPTS = 6;
const WINDOW_MS = 15 * 60 * 1000;
const DUMMY_PASSWORD_HASH = `scrypt$${'00'.repeat(16)}$${'00'.repeat(64)}`;

function getAuthSecret() {
  const envSecret = process.env.SBS_AUTH_SECRET || process.env.ADMIN_AUTH_SECRET;
  if (envSecret && envSecret.length >= 16) return envSecret;
  const seed = process.env.DATABASE_URL || process.env.VERCEL_PROJECT_ID || 'sbs-group-auth-hmac-secret-2026';
  return crypto.createHash('sha256').update(seed).digest('hex');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hexKey] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hexKey, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function isStrongPassword(password) {
  const s = String(password || '');
  return (
    s.length >= 10 &&
    /[a-z]/.test(s) &&
    /[A-Z]/.test(s) &&
    /\d/.test(s) &&
    /[^A-Za-z0-9]/.test(s)
  );
}

function signToken(payload, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const map = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return map;
}

function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'local';
}

function getAttemptKey(ip, username) {
  return `${ip}:${String(username || '').trim().toLowerCase()}`;
}

function isRateLimited(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key) {
  const entry = loginAttempts.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${isProd ? '; Secure' : ''}`;
  res.setHeader('Set-Cookie', cookie);
}

function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${isProd ? '; Secure' : ''}`);
}

export function getAuthenticatedAdmin(req) {
  const cookies = parseCookies(req);
  const authHeader = req.headers?.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = cookies[SESSION_COOKIE_NAME] || bearer;
  const payload = verifyToken(token);
  if (!payload || payload.stage !== 'authenticated') return null;
  return payload;
}

async function ensureDefaultAdminUser() {
  await dbQuery(`
    CREATE TABLE IF NOT EXISTS sbs_admin_users (
      id VARCHAR(64) PRIMARY KEY,
      entity_slug VARCHAR(64) NOT NULL DEFAULT 'sbs-group',
      username VARCHAR(80) NOT NULL UNIQUE,
      display_name VARCHAR(160) NOT NULL,
      email VARCHAR(200),
      role VARCHAR(64) NOT NULL DEFAULT 'ADMIN',
      password_hash TEXT NOT NULL,
      totp_secret TEXT NOT NULL,
      totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      recovery_codes_hash JSONB NOT NULL DEFAULT '[]'::jsonb,
      last_login_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const username = (process.env.SBS_ADMIN_USERNAME || 'admin-sbs').trim().toLowerCase();
  const res = await dbQuery(`SELECT * FROM sbs_admin_users WHERE LOWER(username) = $1 LIMIT 1`, [username]);
  if (res.rowCount > 0) return res.rows[0];

  const initialPassword = process.env.SBS_ADMIN_PASSWORD || 'SbsGroup@2026!';
  const passwordHash = hashPassword(initialPassword);
  const inserted = await dbQuery(
    `INSERT INTO sbs_admin_users
      (id, entity_slug, username, display_name, email, role, password_hash, totp_secret, totp_enabled, recovery_codes_hash)
     VALUES ($1, 'sbs-group', $2, $3, $4, 'ADMIN', $5, 'disabled', FALSE, '[]'::jsonb)
     ON CONFLICT (username) DO NOTHING
     RETURNING *`,
    [
      'ADM-SBS-01',
      username,
      'Direction Générale SB-S GROUP',
      'contact@sbs-group.sn',
      passwordHash,
    ]
  );
  if (inserted.rowCount > 0) return inserted.rows[0];
  const retry = await dbQuery(`SELECT * FROM sbs_admin_users WHERE LOWER(username) = $1 LIMIT 1`, [username]);
  return retry.rows[0];
}

export async function handleAdminAuthApi(req, res, pathname, method, sendJson, readJsonBody) {
  res.setHeader('Cache-Control', 'no-store');

  if (pathname === '/api/admin/auth/me' && method === 'GET') {
    const admin = getAuthenticatedAdmin(req);
    if (!admin) return sendJson(res, 200, { authenticated: false, user: null });
    return sendJson(res, 200, {
      authenticated: true,
      user: {
        id: admin.sub,
        username: admin.username,
        displayName: admin.displayName,
        role: admin.role,
        twoFactorEnabled: false,
      },
    });
  }

  if (pathname === '/api/admin/auth/logout' && method === 'POST') {
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/auth/login' && method === 'POST') {
    const ip = getClientIp(req);
    try {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!username || !password) {
        return sendJson(res, 400, { ok: false, error: 'Identifiant et mot de passe obligatoires.' });
      }

      const attemptKey = getAttemptKey(ip, username);
      if (isRateLimited(attemptKey)) {
        return sendJson(res, 429, { ok: false, error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
      }

      await ensureDefaultAdminUser();
      const userRes = await dbQuery(`SELECT * FROM sbs_admin_users WHERE LOWER(username) = $1 LIMIT 1`, [username]);
      const user = userRes.rows[0];
      if (!user) {
        verifyPassword(password, DUMMY_PASSWORD_HASH);
        recordFailure(attemptKey);
        return sendJson(res, 401, { ok: false, error: 'Identifiant ou mot de passe incorrect.' });
      }

      if (!verifyPassword(password, user.password_hash)) {
        recordFailure(attemptKey);
        return sendJson(res, 401, { ok: false, error: 'Identifiant ou mot de passe incorrect.' });
      }

      loginAttempts.delete(attemptKey);
      await dbQuery(
        `UPDATE sbs_admin_users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [user.id]
      );

      const sessionToken = signToken(
        { sub: user.id, username: user.username, displayName: user.display_name, role: user.role, stage: 'authenticated' },
        SESSION_TTL_SECONDS
      );
      setSessionCookie(res, sessionToken);

      return sendJson(res, 200, {
        ok: true,
        requires2fa: false,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.display_name,
          role: user.role,
          twoFactorEnabled: false,
        },
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/admin/auth/verify-2fa' && method === 'POST') {
    return sendJson(res, 410, {
      ok: false,
      error: 'La double authentification (2FA) a été désactivée sur SB-S GROUP. Connectez-vous directement avec votre identifiant et mot de passe.',
    });
  }

  if (pathname === '/api/admin/auth/change-password' && method === 'POST') {
    const admin = getAuthenticatedAdmin(req);
    if (!admin) return sendJson(res, 401, { ok: false, error: 'Non authentifié.' });
    const ip = getClientIp(req);
    const attemptKey = getAttemptKey(ip, admin.username);
    if (isRateLimited(attemptKey)) {
      return sendJson(res, 429, { ok: false, error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
    }
    try {
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      if (!isStrongPassword(newPassword)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Le nouveau mot de passe doit contenir au moins 10 caractères avec majuscule, minuscule, chiffre et caractère spécial.',
        });
      }
      if (newPassword === currentPassword) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Le nouveau mot de passe doit être différent du mot de passe actuel.',
        });
      }
      const userRes = await dbQuery(`SELECT * FROM sbs_admin_users WHERE id = $1 LIMIT 1`, [admin.sub]);
      const user = userRes.rows[0];
      if (!user || !verifyPassword(currentPassword, user.password_hash)) {
        recordFailure(attemptKey);
        return sendJson(res, 401, { ok: false, error: 'Mot de passe actuel incorrect.' });
      }
      loginAttempts.delete(attemptKey);
      const nextHash = hashPassword(newPassword);
      await dbQuery(`UPDATE sbs_admin_users SET password_hash = $2, updated_at = NOW() WHERE id = $1`, [user.id, nextHash]);

      const renewedToken = signToken(
        { sub: user.id, username: user.username, displayName: user.display_name, role: user.role, stage: 'authenticated' },
        SESSION_TTL_SECONDS
      );
      setSessionCookie(res, renewedToken);

      return sendJson(res, 200, { ok: true, message: 'Mot de passe mis à jour avec succès (hash salé scrypt).' });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return false;
}
