import crypto from 'crypto';
import { dbQuery } from './db/pool.js';

const SESSION_COOKIE_NAME = 'sbs_group_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8h
const PENDING_2FA_TTL_SECONDS = 10 * 60; // 10 min
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const loginAttempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

function getAuthSecret() {
  const envSecret = process.env.SBS_AUTH_SECRET || process.env.ADMIN_AUTH_SECRET;
  if (envSecret && envSecret.length >= 16) return envSecret;
  const seed = process.env.DATABASE_URL || process.env.VERCEL_PROJECT_ID || 'sbs-group-2fa-hmac-secret-2026';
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

export function generateBase32Secret(byteLen = 20) {
  const bytes = crypto.randomBytes(byteLen);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32ToBuffer(base32) {
  const cleaned = String(base32 || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateTotpCode(secretBase32, timestampMs = Date.now(), stepSeconds = 30) {
  const key = base32ToBuffer(secretBase32);
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  counterBuf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secretBase32, code, window = 1) {
  const normalized = String(code || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(normalized)) return false;
  const now = Date.now();
  for (let w = -window; w <= window; w++) {
    const candidate = generateTotpCode(secretBase32, now + w * 30_000);
    if (crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(normalized))) {
      return true;
    }
  }
  return false;
}

export function buildOtpAuthUri({ issuer = 'SB-S GROUP', accountName, secret }) {
  const label = encodeURIComponent(`${issuer}:${accountName}`);
  const iss = encodeURIComponent(issuer);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${iss}&algorithm=SHA1&digits=6&period=30`;
}

function generateRecoveryCodes() {
  const plain = [];
  const hashed = [];
  for (let i = 0; i < 8; i++) {
    const code = `${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    plain.push(code);
    hashed.push(crypto.createHash('sha256').update(code).digest('hex'));
  }
  return { plain, hashed };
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

function isRateLimited(ip) {
  const entry = loginAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip) {
  const entry = loginAttempts.get(ip);
  if (!entry || Date.now() > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW_MS });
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
  const totpSecret = generateBase32Secret(20);
  const { hashed } = generateRecoveryCodes();
  const inserted = await dbQuery(
    `INSERT INTO sbs_admin_users
      (id, entity_slug, username, display_name, email, role, password_hash, totp_secret, totp_enabled, recovery_codes_hash)
     VALUES ($1, 'sbs-group', $2, $3, $4, 'ADMIN', $5, $6, FALSE, $7::jsonb)
     ON CONFLICT (username) DO NOTHING
     RETURNING *`,
    [
      'ADM-SBS-01',
      username,
      'Direction Générale SB-S GROUP',
      'contact@sbs-group.sn',
      passwordHash,
      totpSecret,
      JSON.stringify(hashed),
    ]
  );
  if (inserted.rowCount > 0) return inserted.rows[0];
  const retry = await dbQuery(`SELECT * FROM sbs_admin_users WHERE LOWER(username) = $1 LIMIT 1`, [username]);
  return retry.rows[0];
}

export async function handleAdminAuthApi(req, res, pathname, method, sendJson, readJsonBody) {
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
        twoFactorEnabled: true,
      },
    });
  }

  if (pathname === '/api/admin/auth/logout' && method === 'POST') {
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/auth/login' && method === 'POST') {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return sendJson(res, 429, { ok: false, error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
    }
    try {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!username || !password) {
        return sendJson(res, 400, { ok: false, error: 'Identifiant et mot de passe obligatoires.' });
      }

      await ensureDefaultAdminUser();
      const userRes = await dbQuery(`SELECT * FROM sbs_admin_users WHERE LOWER(username) = $1 LIMIT 1`, [username]);
      const user = userRes.rows[0];
      if (!user || !verifyPassword(password, user.password_hash)) {
        recordFailure(ip);
        return sendJson(res, 401, { ok: false, error: 'Identifiant ou mot de passe incorrect.' });
      }

      const pendingToken = signToken(
        { sub: user.id, username: user.username, displayName: user.display_name, role: user.role, stage: '2fa_pending' },
        PENDING_2FA_TTL_SECONDS
      );

      const setupRequired = !user.totp_enabled;
      return sendJson(res, 200, {
        ok: true,
        requires2fa: true,
        setupRequired,
        pendingToken,
        ...(setupRequired
          ? {
              manualSecret: user.totp_secret,
              otpauthUrl: buildOtpAuthUri({
                issuer: 'SB-S GROUP',
                accountName: user.username,
                secret: user.totp_secret,
              }),
            }
          : {}),
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/admin/auth/verify-2fa' && method === 'POST') {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return sendJson(res, 429, { ok: false, error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
    }
    try {
      const body = await readJsonBody(req);
      const pending = verifyToken(body.pendingToken);
      if (!pending || pending.stage !== '2fa_pending') {
        return sendJson(res, 401, { ok: false, error: 'Session de vérification expirée. Veuillez vous reconnecter.' });
      }

      const code = String(body.code || '').trim().toUpperCase();
      const userRes = await dbQuery(`SELECT * FROM sbs_admin_users WHERE id = $1 LIMIT 1`, [pending.sub]);
      const user = userRes.rows[0];
      if (!user) return sendJson(res, 401, { ok: false, error: 'Compte introuvable.' });

      let verified = verifyTotpCode(user.totp_secret, code, 1);
      let usedRecovery = false;
      let remainingHashes = Array.isArray(user.recovery_codes_hash) ? [...user.recovery_codes_hash] : [];

      if (!verified && /^[A-F0-9]{4}-[A-F0-9]{4}$/.test(code)) {
        const codeHash = crypto.createHash('sha256').update(code).digest('hex');
        const idx = remainingHashes.indexOf(codeHash);
        if (idx !== -1) {
          verified = true;
          usedRecovery = true;
          remainingHashes.splice(idx, 1);
        }
      }

      if (!verified) {
        recordFailure(ip);
        return sendJson(res, 401, { ok: false, error: 'Code 2FA invalide ou expiré. Vérifiez votre application Authenticator.' });
      }

      loginAttempts.delete(ip);
      let freshRecoveryCodes = null;
      if (!user.totp_enabled) {
        const generated = generateRecoveryCodes();
        freshRecoveryCodes = generated.plain;
        remainingHashes = generated.hashed;
      }

      await dbQuery(
        `UPDATE sbs_admin_users
         SET totp_enabled = TRUE,
             recovery_codes_hash = $2::jsonb,
             last_login_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [user.id, JSON.stringify(remainingHashes)]
      );

      const sessionToken = signToken(
        { sub: user.id, username: user.username, displayName: user.display_name, role: user.role, stage: 'authenticated' },
        SESSION_TTL_SECONDS
      );
      setSessionCookie(res, sessionToken);

      return sendJson(res, 200, {
        ok: true,
        usedRecovery,
        recoveryCodes: freshRecoveryCodes,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.display_name,
          role: user.role,
          twoFactorEnabled: true,
        },
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/admin/auth/change-password' && method === 'POST') {
    const admin = getAuthenticatedAdmin(req);
    if (!admin) return sendJson(res, 401, { ok: false, error: 'Non authentifié.' });
    try {
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      const totpCode = String(body.totpCode || '').trim();
      if (newPassword.length < 10) {
        return sendJson(res, 400, { ok: false, error: 'Le nouveau mot de passe doit contenir au moins 10 caractères.' });
      }
      const userRes = await dbQuery(`SELECT * FROM sbs_admin_users WHERE id = $1 LIMIT 1`, [admin.sub]);
      const user = userRes.rows[0];
      if (!user || !verifyPassword(currentPassword, user.password_hash)) {
        return sendJson(res, 401, { ok: false, error: 'Mot de passe actuel incorrect.' });
      }
      if (!verifyTotpCode(user.totp_secret, totpCode, 1)) {
        return sendJson(res, 401, { ok: false, error: 'Code 2FA Authenticator requis et invalide.' });
      }
      const nextHash = hashPassword(newPassword);
      await dbQuery(`UPDATE sbs_admin_users SET password_hash = $2, updated_at = NOW() WHERE id = $1`, [user.id, nextHash]);
      return sendJson(res, 200, { ok: true, message: 'Mot de passe mis à jour (stocké uniquement sous forme de hash salé scrypt).' });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return false;
}
