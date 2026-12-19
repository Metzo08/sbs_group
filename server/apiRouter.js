import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { dbQuery, checkDbHealth } from './db/pool.js';
import { daoApiMiddleware } from './daoApi.js';
import { handleOffersApi } from './offersApi.js';
import { handleAdminAuthApi, getAuthenticatedAdmin } from './auth2fa.js';
import {
  SBS_COMPANY,
  SBS_KEY_FIGURES,
  SBS_DOMAINS,
  SBS_ORGANIZATION,
  SBS_OWN_CAPABILITIES,
  SBS_ECOSYSTEM_ENTITIES,
  SBS_PARTNERS,
  SBS_PROJECT_CATEGORIES,
  SBS_PROJECTS,
  SBS_WORK_TOOLS,
  SBS_OFFICE_SLIDES,
  SBS_STAFF_TEAM,
} from '../src/data/sbsData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORAGE_ROOT = process.env.VERCEL
  ? '/tmp/sbs-cahiers-offres'
  : path.resolve(__dirname, '../storage/cahiers-offres');
const FILES_DIR = path.join(STORAGE_ROOT, 'files');

const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_DAO_BODY_BYTES = 40 * 1024 * 1024;
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_FILES_PER_DAO = 10;

const ALLOWED_MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.mpp': 'application/vnd.ms-project',
  '.zip': 'application/zip',
};
const VALID_DAO_STATUSES = ['Nouveau', 'En étude', 'Offre transmise', 'Archivé'];

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = MAX_JSON_BYTES) {
  if (req.body !== undefined) {
    try {
      if (typeof req.body === 'string') return Promise.resolve(req.body ? JSON.parse(req.body) : {});
      if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body.length ? JSON.parse(req.body.toString('utf8')) : {});
      return Promise.resolve(req.body || {});
    } catch {
      return Promise.reject(new Error('INVALID_JSON'));
    }
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function hasValidMagicBytes(ext, buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
  if (ext === '.pdf') return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  if (ext === '.xlsx' || ext === '.docx' || ext === '.zip') {
    return buf[0] === 0x50 && buf[1] === 0x4b && ((buf[2] === 0x03 && buf[3] === 0x04) || (buf[2] === 0x05 && buf[3] === 0x06));
  }
  if (ext === '.xls' || ext === '.doc' || ext === '.mpp') {
    const isOle2 = buf.length >= 8 && buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
    const isPk = buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    return isOle2 || isPk;
  }
  return false;
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

function buildStaticFallbackContent() {
  return {
    source: 'static-fallback',
    company: SBS_COMPANY,
    keyFigures: SBS_KEY_FIGURES,
    domains: SBS_DOMAINS,
    organization: SBS_ORGANIZATION,
    ownCapabilities: SBS_OWN_CAPABILITIES,
    entities: SBS_ECOSYSTEM_ENTITIES,
    partners: SBS_PARTNERS,
    projectCategories: SBS_PROJECT_CATEGORIES,
    projects: SBS_PROJECTS,
    workTools: SBS_WORK_TOOLS,
    officeSlides: SBS_OFFICE_SLIDES,
    staffTeam: SBS_STAFF_TEAM,
  };
}

/**
 * Middleware API complet SB-S GROUP (PostgreSQL 17 + repli gracieux si DB non connectée en dev)
 */
export function sbsApiMiddleware(req, res, next) {
  const rawUrl = req.url || '';
  if (!rawUrl.startsWith('/api/')) {
    return next();
  }

  const urlObj = new URL(rawUrl, 'http://127.0.0.1');
  const pathname = urlObj.pathname.replace(/\/+$/, '');
  const method = (req.method || 'GET').toUpperCase();

  // 0. Authentification Admin sécurisée (scrypt + cookie HttpOnly HMAC)
  if (pathname.startsWith('/api/admin/auth/')) {
    handleAdminAuthApi(req, res, pathname, method, sendJson, readJsonBody).catch((err) => {
      if (!res.writableEnded) sendJson(res, 500, { ok: false, error: err.message });
    });
    return;
  }

  // Protection stricte des routes admin & donnees confidentielles (offres, archives, chantiers, flux, contacts GET, DAO GET/files/PATCH/DELETE)
  const isProtectedAdminRoute =
    pathname.startsWith('/api/offres-registre') ||
    pathname.startsWith('/api/offres-archives') ||
    pathname.startsWith('/api/sites') ||
    pathname.startsWith('/api/dispatches') ||
    (pathname === '/api/contacts' && method === 'GET') ||
    (pathname === '/api/cahiers-offres' && method === 'GET') ||
    pathname.startsWith('/api/cahiers-offres/files/') ||
    (pathname.startsWith('/api/cahiers-offres/') && (method === 'PATCH' || method === 'DELETE'));

  if (isProtectedAdminRoute && !getAuthenticatedAdmin(req)) {
    return sendJson(res, 401, { ok: false, error: 'Authentification administrateur SB-S GROUP requise.' });
  }

  // 1. Santé plateforme & PostgreSQL 17
  if (pathname === '/api/health' && method === 'GET') {
    checkDbHealth()
      .then((db) =>
        sendJson(res, 200, {
          ok: true,
          service: 'sbs-group-web',
          domain: process.env.PUBLIC_SITE_URL || 'https://sbs-group.sn',
          storageDriver: process.env.STORAGE_DRIVER || 'local',
          database: db,
          timestamp: new Date().toISOString(),
        })
      )
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  // 2. Contenu dynamique complet du site (PostgreSQL 17 -> fallback statique si DB vide/hors-ligne)
  if (pathname === '/api/content' && method === 'GET') {
    (async () => {
      try {
        const [contentRes, entitiesRes, projectsRes] = await Promise.all([
          dbQuery(`SELECT content_key, payload FROM sbs_site_content WHERE entity_slug = 'sbs-group'`),
          dbQuery(`SELECT entity_slug, name, role, description, url, status, quota_gb, metadata FROM sbs_entities ORDER BY sort_order ASC`),
          dbQuery(`SELECT id, title, category, client, location, year, description, cover_url, gallery, highlights, featured FROM sbs_projects WHERE entity_slug = 'sbs-group' ORDER BY sort_order ASC, created_at DESC`),
        ]);

        const map = {};
        for (const row of contentRes.rows) {
          map[row.content_key] = row.payload;
        }

        const entities = entitiesRes.rows.length > 0
          ? entitiesRes.rows.map((r) => ({
              ...(r.metadata || {}),
              slug: r.entity_slug,
              name: r.name,
              role: r.role,
              description: r.description,
              url: r.url,
              status: r.status,
              quotaGb: r.quota_gb,
            }))
          : SBS_ECOSYSTEM_ENTITIES;

        const staticProjectById = new Map(SBS_PROJECTS.map((sp) => [sp.id, sp]));
        const projects = projectsRes.rows.length > 0
          ? projectsRes.rows.map((p) => {
              const base = staticProjectById.get(p.id) || {};
              const imgs =
                Array.isArray(p.gallery) && p.gallery.length > 0
                  ? p.gallery
                  : Array.isArray(base.images) && base.images.length > 0
                    ? base.images
                    : p.cover_url
                      ? [p.cover_url]
                      : [];
              const summaryText = p.description || base.summary || '';
              return {
                ...base,
                id: p.id,
                title: p.title || base.title || '',
                category: p.category || base.category || '',
                domain: base.domain || p.category || '',
                client: p.client || base.client || '',
                location: p.location || base.location || '',
                year: p.year || base.year || '',
                summary: summaryText,
                description: summaryText,
                synergies: Array.isArray(base.synergies) ? base.synergies : [],
                cover: p.cover_url || imgs[0] || '',
                image: p.cover_url || imgs[0] || '',
                images: imgs,
                gallery: imgs,
                highlights: Array.isArray(p.highlights) ? p.highlights : [],
                featured: Boolean(p.featured),
              };
            })
          : SBS_PROJECTS;

        return sendJson(res, 200, {
          ok: true,
          source: 'postgresql-17',
          company: map.company || SBS_COMPANY,
          keyFigures: map.key_figures || SBS_KEY_FIGURES,
          domains: map.domains || SBS_DOMAINS,
          organization: map.organization || SBS_ORGANIZATION,
          ownCapabilities: map.own_capabilities || SBS_OWN_CAPABILITIES,
          entities,
          partners: map.partners || SBS_PARTNERS,
          projectCategories: map.project_categories || SBS_PROJECT_CATEGORIES,
          projects,
          workTools: map.work_tools || SBS_WORK_TOOLS,
          officeSlides: map.office_slides || SBS_OFFICE_SLIDES,
          staffTeam: map.staff_team || SBS_STAFF_TEAM,
        });
      } catch {
        return sendJson(res, 200, { ok: true, ...buildStaticFallbackContent() });
      }
    })();
    return;
  }

  // 3. Chantiers actifs (Direction Travaux /admin) — CRUD PostgreSQL 17
  if (pathname === '/api/sites' && method === 'GET') {
    dbQuery(`SELECT id, name, client, location, progress, status, linked_entities AS "linkedEntities", created_at AS "createdAt" FROM sbs_sites ORDER BY created_at DESC`)
      .then((r) => sendJson(res, 200, { ok: true, source: 'postgresql-17', sites: r.rows }))
      .catch((err) => sendJson(res, 503, { ok: false, error: err.message }));
    return;
  }

  if (pathname === '/api/sites' && method === 'POST') {
    readJsonBody(req)
      .then(async (body) => {
        const name = String(body.name || '').trim();
        if (!name) return sendJson(res, 400, { ok: false, error: 'Le nom du chantier est obligatoire.' });
        const id = String(body.id || `CH-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`);
        const client = String(body.client || 'Maître d’ouvrage').trim();
        const location = String(body.location || 'Dakar').trim();
        const progress = Math.max(0, Math.min(100, Number(body.progress || 10)));
        const status = String(body.status || 'Démarrage').trim();
        const linkedEntities = Array.isArray(body.linkedEntities) ? body.linkedEntities : ['SB-S LABO'];

        const r = await dbQuery(
          `INSERT INTO sbs_sites (id, entity_slug, name, client, location, progress, status, linked_entities)
           VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7::jsonb)
           RETURNING id, name, client, location, progress, status, linked_entities AS "linkedEntities"`,
          [id, name, client, location, progress, status, JSON.stringify(linkedEntities)]
        );
        return sendJson(res, 201, { ok: true, site: r.rows[0] });
      })
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  if (pathname.startsWith('/api/sites/') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.replace('/api/sites/', ''));
    readJsonBody(req)
      .then(async (body) => {
        const progress = body.progress !== undefined ? Math.max(0, Math.min(100, Number(body.progress))) : null;
        const status = body.status !== undefined ? String(body.status).trim() : null;
        const r = await dbQuery(
          `UPDATE sbs_sites
           SET progress = COALESCE($2, progress),
               status = COALESCE($3, status),
               updated_at = NOW()
           WHERE id = $1
           RETURNING id, name, client, location, progress, status, linked_entities AS "linkedEntities"`,
          [id, progress, status]
        );
        if (r.rowCount === 0) return sendJson(res, 404, { ok: false, error: 'Chantier introuvable.' });
        return sendJson(res, 200, { ok: true, site: r.rows[0] });
      })
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  if (pathname.startsWith('/api/sites/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.replace('/api/sites/', ''));
    dbQuery(`DELETE FROM sbs_sites WHERE id = $1`, [id])
      .then(() => sendJson(res, 200, { ok: true }))
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  // 4. Flux inter-entités (7 entités) — CRUD PostgreSQL 17
  if (pathname === '/api/dispatches' && method === 'GET') {
    dbQuery(`SELECT id, target, site, detail, status, TO_CHAR(dispatch_date, 'YYYY-MM-DD') AS date FROM sbs_dispatches ORDER BY created_at DESC`)
      .then((r) => sendJson(res, 200, { ok: true, source: 'postgresql-17', dispatches: r.rows }))
      .catch((err) => sendJson(res, 503, { ok: false, error: err.message }));
    return;
  }

  if (pathname === '/api/dispatches' && method === 'POST') {
    readJsonBody(req)
      .then(async (body) => {
        const target = String(body.target || 'SB-S LOGISTIK').trim();
        const site = String(body.site || '').trim();
        const detail = String(body.detail || '').trim();
        if (!site || !detail) {
          return sendJson(res, 400, { ok: false, error: 'Chantier et détail obligatoires.' });
        }
        const id = String(body.id || `FLX-${String(Date.now()).slice(-4)}`);
        const status = String(body.status || 'En attente').trim();
        const date = String(body.date || new Date().toISOString().slice(0, 10));
        const r = await dbQuery(
          `INSERT INTO sbs_dispatches (id, entity_slug, target, site, detail, status, dispatch_date)
           VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6)
           RETURNING id, target, site, detail, status, TO_CHAR(dispatch_date, 'YYYY-MM-DD') AS date`,
          [id, target, site, detail, status, date]
        );
        return sendJson(res, 201, { ok: true, dispatch: r.rows[0] });
      })
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  if (pathname.startsWith('/api/dispatches/') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.replace('/api/dispatches/', ''));
    readJsonBody(req)
      .then(async (body) => {
        const status = String(body.status || '').trim();
        const r = await dbQuery(
          `UPDATE sbs_dispatches SET status = $2, updated_at = NOW() WHERE id = $1
           RETURNING id, target, site, detail, status, TO_CHAR(dispatch_date, 'YYYY-MM-DD') AS date`,
          [id, status]
        );
        if (r.rowCount === 0) return sendJson(res, 404, { ok: false, error: 'Flux introuvable.' });
        return sendJson(res, 200, { ok: true, dispatch: r.rows[0] });
      })
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  if (pathname.startsWith('/api/dispatches/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.replace('/api/dispatches/', ''));
    dbQuery(`DELETE FROM sbs_dispatches WHERE id = $1`, [id])
      .then(() => sendJson(res, 200, { ok: true }))
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  // 5. Contacts & demandes commerciales — PostgreSQL 17
  if (pathname === '/api/contacts' && method === 'GET') {
    dbQuery(`SELECT id, name, company, phone, email, subject, message, status, created_at AS "createdAt" FROM sbs_contact_messages ORDER BY created_at DESC LIMIT 200`)
      .then((r) => sendJson(res, 200, { ok: true, contacts: r.rows }))
      .catch((err) => sendJson(res, 503, { ok: false, error: err.message }));
    return;
  }

  if (pathname === '/api/contacts' && method === 'POST') {
    readJsonBody(req)
      .then(async (body) => {
        const name = String(body.name || '').trim();
        const message = String(body.message || '').trim();
        if (!name || !message) {
          return sendJson(res, 400, { ok: false, error: 'Le nom et le message sont obligatoires.' });
        }
        const id = `MSG-${String(Date.now()).slice(-6)}`;
        const r = await dbQuery(
          `INSERT INTO sbs_contact_messages (id, entity_slug, name, company, phone, email, subject, message)
           VALUES ($1, 'sbs-group', $2, $3, $4, $5, $6, $7)
           RETURNING id, name, company, phone, email, subject, message, status, created_at AS "createdAt"`,
          [
            id,
            name,
            String(body.company || '').trim(),
            String(body.phone || '').trim(),
            String(body.email || '').trim(),
            String(body.subject || 'Demande de contact SB-S GROUP').trim(),
            message,
          ]
        );
        return sendJson(res, 201, { ok: true, contact: r.rows[0] });
      })
      .catch((err) => sendJson(res, 500, { ok: false, error: err.message }));
    return;
  }

  // 6. Cahiers d'Offres (DAO) — PostgreSQL 17 en priorité, avec repli sur daoApiMiddleware si DB indisponible
  if (pathname.startsWith('/api/cahiers-offres')) {
    if (pathname.startsWith('/api/cahiers-offres/files/')) {
      return daoApiMiddleware(req, res, next);
    }

    if (pathname === '/api/cahiers-offres' && method === 'GET') {
      (async () => {
        try {
          const [dRes, fRes] = await Promise.all([
            dbQuery(`SELECT * FROM sbs_dao_dossiers ORDER BY created_at DESC LIMIT 200`),
            dbQuery(`SELECT * FROM sbs_dao_files ORDER BY created_at ASC`),
          ]);
          const filesByDossier = new Map();
          for (const f of fRes.rows) {
            const arr = filesByDossier.get(f.dossier_id) || [];
            arr.push({
              originalName: f.original_name,
              storedName: f.stored_name,
              ext: f.ext,
              sizeBytes: Number(f.size_bytes),
              sizeLabel: f.size_label,
              downloadUrl: `/api/cahiers-offres/files/${f.stored_name}?name=${encodeURIComponent(f.original_name)}`,
            });
            filesByDossier.set(f.dossier_id, arr);
          }
          const dossiers = dRes.rows.map((d) => ({
            id: d.id,
            createdAt: d.created_at,
            date: new Date(d.created_at).toISOString().slice(0, 10),
            status: d.status,
            assignedTo: d.assigned_to,
            clientName: d.client_name,
            clientPhone: d.client_phone,
            clientEmail: d.client_email,
            domain: d.domain,
            location: d.location,
            deadline: d.deadline,
            reference: d.reference,
            notes: d.notes,
            files: filesByDossier.get(d.id) || [],
          }));
          return sendJson(res, 200, { success: true, source: 'postgresql-17', count: dossiers.length, dossiers });
        } catch {
          return daoApiMiddleware(req, res, next);
        }
      })();
      return;
    }

    if (pathname === '/api/cahiers-offres' && method === 'POST') {
      readJsonBody(req, MAX_DAO_BODY_BYTES)
        .then(async (body) => {
          const clientName = String(body.clientName || '').trim();
          const clientPhone = String(body.clientPhone || '').trim();
          if (!clientName || !clientPhone) {
            return sendJson(res, 400, { success: false, error: 'Le nom / société et le téléphone sont obligatoires.' });
          }

          fs.mkdirSync(FILES_DIR, { recursive: true });
          const aoId = `AO-${Date.now().toString().slice(-6)}`;
          const incomingFiles = Array.isArray(body.attachments) ? body.attachments.slice(0, MAX_FILES_PER_DAO) : [];
          const savedFiles = [];

          for (const att of incomingFiles) {
            if (!att || !att.fileName || !att.fileBase64) continue;
            const originalName = path.basename(String(att.fileName)).slice(0, 180);
            const ext = path.extname(originalName).toLowerCase();
            if (!ALLOWED_MIME_BY_EXT[ext]) {
              return sendJson(res, 400, { success: false, error: `Extension non autorisée : ${originalName}.` });
            }
            const base64Data = String(att.fileBase64).includes(',') ? String(att.fileBase64).split(',')[1] : String(att.fileBase64);
            const buffer = Buffer.from(base64Data, 'base64');
            if (buffer.length > MAX_FILE_BYTES) {
              return sendJson(res, 400, { success: false, error: `Le fichier ${originalName} dépasse 15 Mo.` });
            }
            if (!hasValidMagicBytes(ext, buffer)) {
              return sendJson(res, 400, { success: false, error: `Signature binaire invalide pour ${originalName}.` });
            }
            const fileUuid = crypto.randomUUID();
            const storedName = `${fileUuid}${ext}`;
            fs.writeFileSync(path.join(FILES_DIR, storedName), buffer);
            savedFiles.push({
              id: fileUuid,
              originalName,
              storedName,
              ext,
              sizeBytes: buffer.length,
              sizeLabel: formatBytes(buffer.length),
              downloadUrl: `/api/cahiers-offres/files/${storedName}?name=${encodeURIComponent(originalName)}`,
            });
          }

          await dbQuery(
            `INSERT INTO sbs_dao_dossiers (id, entity_slug, status, client_name, client_phone, client_email, domain, location, deadline, reference, notes)
             VALUES ($1, 'sbs-group', 'Nouveau', $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              aoId,
              clientName,
              clientPhone,
              String(body.clientEmail || '').trim(),
              String(body.domain || 'Bâtiment').trim(),
              String(body.location || 'Dakar').trim(),
              String(body.deadline || '').trim(),
              String(body.reference || '').trim(),
              String(body.notes || '').trim(),
            ]
          );

          for (const f of savedFiles) {
            await dbQuery(
              `INSERT INTO sbs_dao_files (id, dossier_id, entity_slug, original_name, stored_name, ext, size_bytes, size_label, storage_driver, storage_key)
               VALUES ($1, $2, 'sbs-group', $3, $4, $5, $6, $7, $8, $9)`,
              [f.id, aoId, f.originalName, f.storedName, f.ext, f.sizeBytes, f.sizeLabel, process.env.STORAGE_DRIVER || 'local', f.storedName]
            );
          }

          return sendJson(res, 201, {
            success: true,
            dossier: {
              id: aoId,
              createdAt: new Date().toISOString(),
              date: new Date().toISOString().slice(0, 10),
              status: 'Nouveau',
              assignedTo: 'Mme Mareme DIOP (Bureau des Méthodes & Commercial)',
              clientName,
              clientPhone,
              clientEmail: String(body.clientEmail || '').trim(),
              domain: String(body.domain || 'Bâtiment').trim(),
              location: String(body.location || 'Dakar').trim(),
              deadline: String(body.deadline || '').trim(),
              reference: String(body.reference || '').trim(),
              notes: String(body.notes || '').trim(),
              files: savedFiles,
            },
          });
        })
        .catch((err) => {
          if (err && err.message === 'PAYLOAD_TOO_LARGE') {
            return sendJson(res, 413, { success: false, error: 'Dossier trop volumineux (limite 40 Mo).' });
          }
          return sendJson(res, 500, { success: false, error: err?.message || 'Erreur serveur DAO.' });
        });
      return;
    }

    if (pathname.startsWith('/api/cahiers-offres/') && method === 'PATCH') {
      const id = decodeURIComponent(pathname.replace('/api/cahiers-offres/', ''));
      readJsonBody(req)
        .then(async (body) => {
          const nextStatus = String(body.status || '').trim();
          if (!VALID_DAO_STATUSES.includes(nextStatus)) {
            return sendJson(res, 400, { success: false, error: 'Statut invalide.' });
          }
          const r = await dbQuery(`UPDATE sbs_dao_dossiers SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING id, status`, [id, nextStatus]);
          if (r.rowCount === 0) return daoApiMiddleware(req, res, next);
          return sendJson(res, 200, { success: true, dossier: r.rows[0] });
        })
        .catch((err) => sendJson(res, 500, { success: false, error: err.message }));
      return;
    }

    if (pathname.startsWith('/api/cahiers-offres/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.replace('/api/cahiers-offres/', ''));
      (async () => {
        try {
          const fRes = await dbQuery(`SELECT stored_name FROM sbs_dao_files WHERE dossier_id = $1`, [id]);
          for (const f of fRes.rows) {
            const fp = path.join(FILES_DIR, path.basename(f.stored_name || ''));
            if (fp.startsWith(FILES_DIR) && fs.existsSync(fp)) {
              try { fs.unlinkSync(fp); } catch { /* ignore */ }
            }
          }
          await dbQuery(`DELETE FROM sbs_dao_dossiers WHERE id = $1`, [id]);
          return sendJson(res, 200, { success: true });
        } catch {
          return daoApiMiddleware(req, res, next);
        }
      })();
      return;
    }
  }

  // 2b. Planning des offres du lundi, Archivage DAO/DEVIS/OTF & Générateur d'offres
  if (pathname.startsWith('/api/offres-registre') || pathname.startsWith('/api/offres-archives')) {
    handleOffersApi(req, res, pathname, urlObj, method, sendJson, readJsonBody).catch((err) => {
      if (!res.writableEnded) sendJson(res, 500, { ok: false, error: err.message });
    });
    return;
  }

  return sendJson(res, 404, { ok: false, error: `Route API inconnue : ${pathname}` });
}

export function sbsApiVitePlugin() {
  return {
    name: 'sbs-api-pg17-plugin',
    configureServer(server) {
      server.middlewares.use(sbsApiMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(sbsApiMiddleware);
    },
  };
}
