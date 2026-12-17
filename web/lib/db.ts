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

let schemaReady: Promise<void> | null = null;

// Migrasi non-breaking ringan untuk API (aman dipanggil berulang kali)
export function ensureCoursesSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await pool.query("ALTER TABLE courses ADD COLUMN IF NOT EXISTS platform VARCHAR(30) NOT NULL DEFAULT 'udemy'");
      await pool.query("ALTER TABLE courses ADD COLUMN IF NOT EXISTS access_type VARCHAR(30) NOT NULL DEFAULT 'full_free'");
      await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS provider VARCHAR(150)');
      await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS source_url TEXT');
      await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_id TEXT');
      await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_en TEXT');
      await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ NULL');
      await pool.query('UPDATE courses SET platform = $1 WHERE platform IS NULL', ['udemy']);
      await pool.query('ALTER TABLE courses ALTER COLUMN platform SET NOT NULL');
      await pool.query('ALTER TABLE courses ALTER COLUMN coupon_code DROP NOT NULL');
    })().catch((err) => {
      schemaReady = null;
      console.warn('[DB] Migrasi kolom opsional dilewati:', err.message);
    });
  }
  return schemaReady;
}

// Singleton agar hot-reload development tidak membuat koneksi baru terus-menerus
export const pool: Pool = globalThis.__coursehubPgPool ?? createPool();
globalThis.__coursehubPgPool = pool;
