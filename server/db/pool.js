import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

let poolInstance = null;

function buildPoolConfig() {
  const connectionString = (process.env.DATABASE_URL || '').trim();
  const sslMode = (process.env.PGSSLMODE || '').trim().toLowerCase();

  if (connectionString) {
    const isRemoteCloud =
      !/localhost|127\.0\.0\.1|postgres:/i.test(connectionString) ||
      sslMode === 'require' ||
      connectionString.includes('sslmode=require');

    return {
      connectionString,
      max: Number(process.env.DB_POOL_MAX || 20),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ...(isRemoteCloud ? { ssl: { rejectUnauthorized: false } } : {}),
    };
  }

  return {
    host: process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE || 'sbs_group',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    max: Number(process.env.DB_POOL_MAX || 20),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };
}

export function getPool() {
  if (!poolInstance) {
    poolInstance = new Pool(buildPoolConfig());
    poolInstance.on('error', (err) => {
      console.warn('[SBS DB Pool] Erreur client inactif :', err.message);
    });
  }
  return poolInstance;
}

export async function dbQuery(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

export async function checkDbHealth() {
  try {
    const res = await dbQuery(
      `SELECT current_database() AS db, version() AS pg_version,
              (SELECT COUNT(*)::int FROM sbs_entities) AS entities_count,
              (SELECT COUNT(*)::int FROM sbs_projects) AS projects_count,
              (SELECT COUNT(*)::int FROM sbs_sites) AS sites_count`
    );
    return { ok: true, ...res.rows[0] };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}
