import 'dotenv/config';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sbsApiMiddleware } from './apiRouter.js';
import { runInitAndSeed } from './db/initAndSeed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 3006);
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

function serveStatic(req, res) {
  const urlObj = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';

  let fullPath = path.join(DIST_DIR, reqPath);
  if (!fullPath.startsWith(DIST_DIR)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(DIST_DIR, 'index.html');
  }

  if (!fs.existsSync(fullPath)) {
    res.statusCode = 503;
    res.end('Build frontend manquant. Exécutez npm run build.');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (reqPath.startsWith('/assets/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    res.setHeader('Cache-Control', 'no-cache');
  }
  fs.createReadStream(fullPath).pipe(res);
}

async function start() {
  if (process.env.AUTO_DB_INIT !== 'false') {
    try {
      await runInitAndSeed();
    } catch (err) {
      console.warn('[SBS Prod Server] Init DB différée (vérifiez DATABASE_URL) :', err.message);
    }
  }

  const server = http.createServer((req, res) => {
    sbsApiMiddleware(req, res, () => serveStatic(req, res));
  });

  server.listen(PORT, HOST, () => {
    console.log(`[SBS GROUP Production] Serveur actif sur http://${HOST}:${PORT} (domaine cible : ${process.env.PUBLIC_SITE_URL || 'https://sbs-group.sn'})`);
  });
}

start();
