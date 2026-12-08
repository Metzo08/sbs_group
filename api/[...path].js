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
