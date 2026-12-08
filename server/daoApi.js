import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORAGE_ROOT = process.env.VERCEL
  ? '/tmp/sbs-cahiers-offres'
  : path.resolve(__dirname, '../storage/cahiers-offres');
const FILES_DIR = path.join(STORAGE_ROOT, 'files');
const INDEX_FILE = path.join(STORAGE_ROOT, 'index.json');

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 Mo par pièce
const MAX_BODY_BYTES = 40 * 1024 * 1024; // 40 Mo total base64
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

const VALID_STATUSES = ['Nouveau', 'En étude', 'Offre transmise', 'Archivé'];

function ensureStorage() {
  fs.mkdirSync(FILES_DIR, { recursive: true });
  if (!fs.existsSync(INDEX_FILE)) {
    fs.writeFileSync(INDEX_FILE, '[]', 'utf8');
  }
}

function readIndex() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(INDEX_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIndex(list) {
  ensureStorage();
  const tmpFile = `${INDEX_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmpFile, INDEX_FILE);
}

/**
 * Vérification stricte des magic bytes binaires (anti fichiers piégés / renommés)
 */
function hasValidMagicBytes(ext, buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;

  if (ext === '.pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.xlsx' || ext === '.docx' || ext === '.zip') {
    // ZIP / OOXML signature: PK\x03\x04 ou PK\x05\x06 (archive vide)
    return (
      buf[0] === 0x50 &&
      buf[1] === 0x4b &&
      ((buf[2] === 0x03 && buf[3] === 0x04) || (buf[2] === 0x05 && buf[3] === 0x06))
    );
  }
  if (ext === '.xls' || ext === '.doc' || ext === '.mpp') {
    // Microsoft Compound File Binary (OLE2): D0 CF 11 E0 A1 B1 1A E1
    const isOle2 =
      buf.length >= 8 &&
      buf[0] === 0xd0 &&
      buf[1] === 0xcf &&
      buf[2] === 0x11 &&
      buf[3] === 0xe0 &&
      buf[4] === 0xa1 &&
      buf[5] === 0xb1 &&
      buf[6] === 0x1a &&
      buf[7] === 0xe1;
    // Certains fichiers MS Project / Word exportés récents peuvent être OOXML (PK)
    const isPk = buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    return isOle2 || isPk;
  }
  return false;
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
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

/**
 * Middleware Node/Connect compatible Vite dev, Vite preview et serveur Node standalone
 */
export function daoApiMiddleware(req, res, next) {
  const rawUrl = req.url || '';
  if (!rawUrl.startsWith('/api/cahiers-offres')) {
    return next();
  }

  const urlObj = new URL(rawUrl, 'http://127.0.0.1');
  const pathname = urlObj.pathname.replace(/\/+$/, '');
  const method = (req.method || 'GET').toUpperCase();

  // 1. GET /api/cahiers-offres — Liste des dossiers reçus
  if (pathname === '/api/cahiers-offres' && method === 'GET') {
    const dossiers = readIndex();
    return sendJson(res, 200, { success: true, count: dossiers.length, dossiers });
  }

  // 2. POST /api/cahiers-offres — Dépôt d'un nouveau Cahier d'Offres avec pièces jointes
  if (pathname === '/api/cahiers-offres' && method === 'POST') {
    readJsonBody(req)
      .then((body) => {
        const clientName = String(body.clientName || '').trim();
        const clientPhone = String(body.clientPhone || '').trim();
        const clientEmail = String(body.clientEmail || '').trim();
        const domain = String(body.domain || 'Bâtiment').trim();
        const location = String(body.location || 'Dakar').trim();
        const deadline = String(body.deadline || '').trim();
        const reference = String(body.reference || '').trim();
        const notes = String(body.notes || '').trim();

        if (!clientName || !clientPhone) {
          return sendJson(res, 400, {
            success: false,
            error: 'Le nom / société et le numéro de téléphone sont obligatoires.',
          });
        }

        ensureStorage();
        const aoId = `AO-${Date.now().toString().slice(-6)}`;
        const incomingFiles = Array.isArray(body.attachments)
          ? body.attachments.slice(0, MAX_FILES_PER_DAO)
          : [];

        const savedFiles = [];
        for (const att of incomingFiles) {
          if (!att || !att.fileName || !att.fileBase64) continue;

          const originalName = path.basename(String(att.fileName)).slice(0, 180);
          const ext = path.extname(originalName).toLowerCase();
          if (!ALLOWED_MIME_BY_EXT[ext]) {
            return sendJson(res, 400, {
              success: false,
              error: `Extension non autorisée : ${originalName}. Utilisez Excel (.xlsx/.xls), Word (.docx/.doc), PDF (.pdf), MS Project (.mpp) ou ZIP.`,
            });
          }

          const base64Data = String(att.fileBase64).includes(',')
            ? String(att.fileBase64).split(',')[1]
            : String(att.fileBase64);
          const buffer = Buffer.from(base64Data, 'base64');

          if (buffer.length > MAX_FILE_BYTES) {
            return sendJson(res, 400, {
              success: false,
              error: `Le fichier ${originalName} dépasse la limite autorisée de 15 Mo.`,
            });
          }

          if (!hasValidMagicBytes(ext, buffer)) {
            return sendJson(res, 400, {
              success: false,
              error: `Signature binaire invalide pour ${originalName}. Vérifiez qu'il s'agit bien d'un vrai fichier ${ext.toUpperCase()}.`,
            });
          }

          const storedName = `${crypto.randomUUID()}${ext}`;
          fs.writeFileSync(path.join(FILES_DIR, storedName), buffer);

          savedFiles.push({
            originalName,
            storedName,
            ext,
            sizeBytes: buffer.length,
            sizeLabel: formatBytes(buffer.length),
            downloadUrl: `/api/cahiers-offres/files/${storedName}?name=${encodeURIComponent(originalName)}`,
          });
        }

        const dossier = {
          id: aoId,
          createdAt: new Date().toISOString(),
          date: new Date().toISOString().slice(0, 10),
          status: 'Nouveau',
          assignedTo: 'Mme Mareme DIOP (Bureau des Méthodes & Commercial)',
          clientName,
          clientPhone,
          clientEmail,
          domain,
          location,
          deadline,
          reference,
          notes,
          files: savedFiles,
        };

        const dossiers = readIndex();
        dossiers.unshift(dossier);
        writeIndex(dossiers);

        return sendJson(res, 201, { success: true, dossier });
      })
      .catch((err) => {
        if (err && err.message === 'PAYLOAD_TOO_LARGE') {
          return sendJson(res, 413, {
            success: false,
            error: 'Dossier trop volumineux (limite globale 40 Mo).',
          });
        }
        return sendJson(res, 400, { success: false, error: 'Requête JSON invalide.' });
      });
    return;
  }

  // 3. GET /api/cahiers-offres/files/:storedName — Téléchargement sécurisé
  if (pathname.startsWith('/api/cahiers-offres/files/') && method === 'GET') {
    const storedName = pathname.replace('/api/cahiers-offres/files/', '');
    if (!/^[a-f0-9-]{36}\.(xlsx|xls|docx|doc|pdf|mpp|zip)$/i.test(storedName)) {
      return sendJson(res, 400, { success: false, error: 'Identifiant de fichier invalide.' });
    }

    const fullPath = path.join(FILES_DIR, storedName);
    if (!fullPath.startsWith(FILES_DIR) || !fs.existsSync(fullPath)) {
      return sendJson(res, 404, { success: false, error: 'Fichier introuvable.' });
    }

    const ext = path.extname(storedName).toLowerCase();
    const downloadName = (urlObj.searchParams.get('name') || storedName).replace(
      /[^a-zA-Z0-9._\s-]/g,
      '_'
    );

    res.statusCode = 200;
    res.setHeader('Content-Type', ALLOWED_MIME_BY_EXT[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    fs.createReadStream(fullPath).pipe(res);
    return;
  }

  // 4. PATCH /api/cahiers-offres/:id — Mise à jour du statut depuis /admin
  if (pathname.startsWith('/api/cahiers-offres/') && method === 'PATCH') {
    const id = pathname.replace('/api/cahiers-offres/', '');
    readJsonBody(req)
      .then((body) => {
        const nextStatus = String(body.status || '').trim();
        if (!VALID_STATUSES.includes(nextStatus)) {
          return sendJson(res, 400, { success: false, error: 'Statut invalide.' });
        }
        const dossiers = readIndex();
        const idx = dossiers.findIndex((d) => d.id === id);
        if (idx === -1) {
          return sendJson(res, 404, { success: false, error: 'Dossier introuvable.' });
        }
        dossiers[idx].status = nextStatus;
        writeIndex(dossiers);
        return sendJson(res, 200, { success: true, dossier: dossiers[idx] });
      })
      .catch(() => sendJson(res, 400, { success: false, error: 'Requête JSON invalide.' }));
    return;
  }

  // 5. DELETE /api/cahiers-offres/:id — Suppression d'un dossier depuis /admin
  if (pathname.startsWith('/api/cahiers-offres/') && method === 'DELETE') {
    const id = pathname.replace('/api/cahiers-offres/', '');
    const dossiers = readIndex();
    const target = dossiers.find((d) => d.id === id);
    if (!target) {
      return sendJson(res, 404, { success: false, error: 'Dossier introuvable.' });
    }
    for (const f of target.files || []) {
      const fp = path.join(FILES_DIR, path.basename(f.storedName || ''));
      if (fp.startsWith(FILES_DIR) && fs.existsSync(fp)) {
        try {
          fs.unlinkSync(fp);
        } catch {
          // ignore cleanup error
        }
      }
    }
    writeIndex(dossiers.filter((d) => d.id !== id));
    return sendJson(res, 200, { success: true });
  }

  return sendJson(res, 404, { success: false, error: 'Endpoint DAO inconnu.' });
}

export function sbsDaoApiPlugin() {
  return {
    name: 'sbs-dao-api-plugin',
    configureServer(server) {
      server.middlewares.use(daoApiMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(daoApiMiddleware);
    },
  };
}
