import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __coursehubPgPool: Pool | undefined;
}

function createPool(): Pool {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pool.on('error', (err) => {
    console.error('[DB] Unexpected idle client error:', err.message);
  });

  return pool;
}

// Singleton agar hot-reload development tidak membuat koneksi baru terus-menerus
export const pool: Pool = globalThis.__coursehubPgPool ?? createPool();
globalThis.__coursehubPgPool = pool;
