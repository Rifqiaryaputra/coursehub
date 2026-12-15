require('dotenv').config();
const http = require('http');
const crypto = require('crypto');
const cron = require('node-cron');
const { Pool } = require('pg');
const { runScraper } = require('./scraper');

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
    return sendJson(202, { status: 'accepted', message: 'Scraper dijadwalkan berjalan' });
  }

  return sendJson(404, { error: 'Not found' });
});

const task = cron.schedule(
  '*/30 * * * *',
  () => {
    triggerScraper('cron');
  },
  { timezone: process.env.TZ || 'Asia/Jakarta' }
);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[WORKER] Endpoint internal berjalan di http://0.0.0.0:${PORT}`);

  // Eksekusi awal 5 detik setelah container menyala
  setTimeout(() => {
    triggerScraper('initial');
  }, 5000);
});

function shutdown(signal) {
  console.log(`[WORKER] Menerima ${signal}, menutup layanan...`);
  task.stop();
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
