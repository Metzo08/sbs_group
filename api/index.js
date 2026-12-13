import { sbsApiMiddleware } from '../server/apiRouter.js';
import { runInitAndSeed } from '../server/db/initAndSeed.js';

let dbInitPromise = null;

async function ensureDbReady() {
  if (!process.env.DATABASE_URL || process.env.AUTO_DB_INIT === 'false') return;
  if (!dbInitPromise) {
    dbInitPromise = runInitAndSeed().catch((err) => {
      console.warn('[SBS Vercel API] Auto-init DB ignoré :', err?.message || err);
      dbInitPromise = null;
    });
  }
  await dbInitPromise;
}

export default async function handler(req, res) {
  // Reconstruire l'URL originale (/api/...) depuis le rewrite Vercel (?__path=...)
  const parsed = new URL(req.url || '/', 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');
  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    req.url = `/api/${rewrittenPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }

  await ensureDbReady();
  return new Promise((resolve) => {
    res.on('finish', resolve);
    res.on('close', resolve);
    sbsApiMiddleware(req, res, () => {
      if (!res.writableEnded) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: 'Route API introuvable.' }));
      }
      resolve();
    });
  });
}
