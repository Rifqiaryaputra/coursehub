require('dotenv').config();
const http = require('http');
const crypto = require('crypto');
const cron = require('node-cron');
const { Pool } = require('pg');
const { runScraper } = require('./scraper');
const { runCourseraScraper } = require('./courseraScraper');
const { sendTelegramDigest } = require('./telegramDigest');

const PORT = Number(process.env.WORKER_PORT || 4000);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected idle client error:', err.message);
});

function safeEqualSecret(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !provided || !expected) {
    return false;
  }
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

async function ensureSchema() {
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS shared_to_tg BOOLEAN DEFAULT FALSE');
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS shared_to_tg_at TIMESTAMPTZ NULL');
  await pool.query("ALTER TABLE courses ADD COLUMN IF NOT EXISTS platform VARCHAR(30) NOT NULL DEFAULT 'udemy'");
  await pool.query("ALTER TABLE courses ADD COLUMN IF NOT EXISTS access_type VARCHAR(30) NOT NULL DEFAULT 'full_free'");
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS provider VARCHAR(150)');
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS source_url TEXT');
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_id TEXT');
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_en TEXT');
  await pool.query('ALTER TABLE courses ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ NULL');
  await pool.query("ALTER TABLE courses ALTER COLUMN platform SET DEFAULT 'udemy'");
  await pool.query('UPDATE courses SET platform = $1 WHERE platform IS NULL', ['udemy']);
  await pool.query("ALTER TABLE courses ALTER COLUMN access_type SET DEFAULT 'full_free'");
  await pool.query('ALTER TABLE courses ALTER COLUMN platform SET NOT NULL');
  await pool.query('ALTER TABLE courses ALTER COLUMN coupon_code DROP NOT NULL');
}

let digestRunning = false;

async function runDigest(reason) {
  if (digestRunning) {
    console.warn(`[TELEGRAM] Digest (${reason}) dilewati: pengiriman sebelumnya masih berjalan.`);
    return { skipped: true, reason: 'in_progress' };
  }
  digestRunning = true;
  console.log(`[TELEGRAM] Trigger digest (${reason})`);
  try {
    const summary = await sendTelegramDigest(pool);
    console.log('[TELEGRAM] Ringkasan digest:', summary);
    return summary;
  } catch (err) {
    console.error('[TELEGRAM] Gagal menjalankan digest:', err.message);
    throw err;
  } finally {
    digestRunning = false;
  }
}

function triggerScraper(reason) {
  console.log(`[SCRAPER] Trigger (${reason})`);
  runScraper(pool)
    .then((summary) => {
      if (!summary?.skipped) console.log('[SCRAPER] Ringkasan:', summary);
    })
    .catch((err) => {
      console.error('[SCRAPER] Gagal dijalankan:', err.message);
    });
}

function triggerCourseraScraper(reason) {
  console.log(`[COURSERA] Trigger (${reason})`);
  runCourseraScraper(pool)
    .then((summary) => {
      if (!summary?.skipped) console.log('[COURSERA] Ringkasan:', summary);
    })
    .catch((err) => {
      console.error('[COURSERA] Gagal dijalankan:', err.message);
    });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'worker:4000'}`);
  const sendJson = (status, payload, extraHeaders = {}) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    });
    res.end(JSON.stringify(payload));
  };

  if (req.method === 'GET' && url.pathname === '/health') {
    return sendJson(200, { status: 'ok', service: 'coursehub-worker' });
  }

  if (req.method === 'POST' && url.pathname === '/run') {
    const provided = req.headers['x-scraper-secret'];
    const expected = process.env.SCRAPER_SECRET;
    if (!safeEqualSecret(typeof provided === 'string' ? provided : '', expected || '')) {
      return sendJson(401, { error: 'Unauthorized: secret tidak cocok' });
    }

    triggerScraper('http');
    triggerCourseraScraper('http');
    return sendJson(202, { status: 'accepted', message: 'Scraper dijadwalkan berjalan' });
  }

  if (req.method === 'POST' && url.pathname === '/digest') {
    const provided = req.headers['x-scraper-secret'];
    const expected = process.env.SCRAPER_SECRET;
    if (!safeEqualSecret(typeof provided === 'string' ? provided : '', expected || '')) {
      return sendJson(401, { error: 'Unauthorized: secret tidak cocok' });
    }

    runDigest('http')
      .then((summary) => sendJson(200, { status: 'ok', summary }))
      .catch((err) => sendJson(500, { status: 'error', error: err.message }));
    return;
  }

  return sendJson(404, { error: 'Not found' });
});

const task = cron.schedule(
  '*/15 * * * *',
  () => {
    triggerScraper('cron-udemy');
  },
  { timezone: process.env.TZ || 'Asia/Jakarta' }
);

const courseraTask = cron.schedule(
  '0 */8 * * *',
  () => {
    triggerCourseraScraper('cron-coursera');
  },
  { timezone: process.env.TZ || 'Asia/Jakarta' }
);

const digestTasks = [
  cron.schedule(
    '30 8 * * *',
    () => {
      runDigest('cron-08:30').catch(() => {});
    },
    { timezone: 'Asia/Jakarta' }
  ),
  cron.schedule(
    '0 20 * * *',
    () => {
      runDigest('cron-20:00').catch(() => {});
    },
    { timezone: 'Asia/Jakarta' }
  ),
];

ensureSchema()
  .then(() => console.log('[DB] Migrasi kolom Telegram selesai.'))
  .catch((err) => console.error('[DB] Migrasi kolom Telegram gagal:', err.message));

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[WORKER] Endpoint internal berjalan di http://0.0.0.0:${PORT}`);

  // Eksekusi awal 5 detik setelah container menyala
  setTimeout(() => {
    triggerScraper('initial');
  }, 5000);

  // Coursera berjalan terpisah agar kegagalan salah satu scraper tidak menghentikan yang lain
  setTimeout(() => {
    triggerCourseraScraper('initial');
  }, 7000);
});

function shutdown(signal) {
  console.log(`[WORKER] Menerima ${signal}, menutup layanan...`);
  task.stop();
  courseraTask.stop();
  digestTasks.forEach((digestTask) => digestTask.stop());
  server.close(async () => {
    try {
      await pool.end();
    } catch {}
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
