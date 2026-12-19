require('dotenv').config();
const http = require('http');
const crypto = require('crypto');
const cron = require('node-cron');
const { Pool } = require('pg');
const { runScraper } = require('./scraper');
const { runCourseraScraper } = require('./courseraScraper');
const { buildCourseSlug } = require('./slug');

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

const DIGEST_MAX_LENGTH = 3900;
const DIGEST_MAX_COURSES = 18;
const DIGEST_URL = 'https://coursehub.web.id';
const DIGEST_FOOTER = `Klaim &amp; cari kelas lainnya di:\n<a href="${DIGEST_URL}">${DIGEST_URL}</a>\n\nTip: Gunakan fitur pencarian atau filter bahasa di web untuk mempercepat.`;

const LANGUAGE_CODES = {
  english: 'EN',
  inggris: 'EN',
  indonesian: 'ID',
  indonesia: 'ID',
  spanish: 'ES',
  spanyol: 'ES',
  french: 'FR',
  prancis: 'FR',
  german: 'DE',
  jerman: 'DE',
  arabic: 'AR',
  arab: 'AR',
  portuguese: 'PT',
  portugis: 'PT',
  turkish: 'TR',
  turki: 'TR',
  hindi: 'HI',
  russian: 'RU',
  rusia: 'RU',
  japanese: 'JA',
  jepang: 'JA',
  italian: 'IT',
  italia: 'IT',
  chinese: 'ZH',
  korean: 'KO',
  dutch: 'NL',
  belanda: 'NL',
};

function escapeDigestHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLanguageCode(rawLanguage) {
  const value = String(rawLanguage || '').trim();
  if (!value) return '';
  const mapped = LANGUAGE_CODES[value.toLowerCase()];
  if (mapped) return mapped;
  if (/^[a-z]{2}$/i.test(value)) return value.toUpperCase();
  return '';
}

function formatJakartaDate(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function buildDailyDigestMessage(courses, totalCount, dateLabel) {
  const allEntries = (Array.isArray(courses) ? courses : [])
    .filter((course) => course && course.id !== undefined && course.id !== null)
    .map((course, index) => {
      const rawTitle = String(course.title || '').trim() || '(tanpa judul)';
      const title = escapeDigestHtml(rawTitle);
      const langCode = getLanguageCode(course.language);
      const slugTitle = rawTitle === '(tanpa judul)' ? 'Untitled Course' : rawTitle;
      const url = `${DIGEST_URL}/course/${buildCourseSlug(slugTitle, course.id)}`;
      return {
        id: course.id,
        line: `${index + 1}. <a href="${escapeDigestHtml(url)}">${title}</a>${langCode ? ` (${langCode})` : ''}`,
      };
    });
  const entries = allEntries.slice(0, DIGEST_MAX_COURSES);
  const total = Math.max(Number(totalCount) || 0, allEntries.length);

  const compose = (count, truncated) => {
    const headerCount = truncated
      ? `${count >= 10 ? Math.floor(count / 10) * 10 : count}+`
      : String(total);
    const header = `<b>CourseHub Daily Update — ${dateLabel}</b>\n${headerCount} kelas baru dengan kupon aktif siap diklaim. Kuota terbatas dan bisa habis sewaktu-waktu.`;
    const remaining = Math.max(0, total - count);
    const footer =
      truncated && remaining > 0
        ? `${DIGEST_FOOTER}\n\nDan ${remaining} kelas lainnya tersedia di web. <a href="${DIGEST_URL}">${DIGEST_URL}</a>`
        : DIGEST_FOOTER;
    const list = entries.slice(0, count).map((entry) => entry.line).join('\n\n');
    const text = `${header}\n\n${list}\n\n${footer}`;
    return { header, footer, list, text };
  };

  if (total === entries.length) {
    const full = compose(entries.length, false);
    if (full.text.length <= DIGEST_MAX_LENGTH) {
      return { text: full.text, ids: entries.map((entry) => entry.id), truncated: false };
    }
  }

  let fitCount = 0;
  for (let count = 1; count <= entries.length; count += 1) {
    if (compose(count, true).text.length <= DIGEST_MAX_LENGTH) {
      fitCount = count;
    } else {
      break;
    }
  }

  if (fitCount === 0 && entries.length) {
    const base = compose(1, true);
    const fixedLength = base.header.length + base.footer.length + 4;
    const available = Math.max(1, DIGEST_MAX_LENGTH - fixedLength);
    const shortLine =
      available > 3
        ? `${entries[0].line.slice(0, available - 3).trimEnd()}...`
        : entries[0].line.slice(0, available);
    entries[0] = { ...entries[0], line: shortLine };
    if (compose(1, true).text.length <= DIGEST_MAX_LENGTH) fitCount = 1;
  }

  if (fitCount === 0) {
    return { text: '', ids: [], truncated: true };
  }

  const finalMessage = compose(fitCount, true);
  return {
    text: finalMessage.text,
    ids: entries.slice(0, fitCount).map((entry) => entry.id),
    truncated: true,
  };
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
    const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
    if (!token || !chatId) {
      console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID kosong, digest dilewati.');
      return { skipped: true, reason: 'missing_config' };
    }

    const { rows } = await pool.query(
      `SELECT id, title, language, created_at, COUNT(*) OVER() AS total_count
         FROM courses
        WHERE is_expired = FALSE
          AND (slots_left IS NULL OR slots_left > 0)
          AND COALESCE(shared_to_tg, FALSE) = FALSE
        ORDER BY created_at DESC
        LIMIT 100`
    );

    if (!rows.length) {
      console.log('[TELEGRAM] Tidak ada kursus baru aktif untuk digest.');
      return { skipped: true, reason: 'no_courses', count: 0 };
    }

    const totalCount = Number(rows[0]?.total_count) || rows.length;
    const digest = buildDailyDigestMessage(rows, totalCount, formatJakartaDate(new Date()));
    if (!digest.text) {
      console.warn('[TELEGRAM] Digest terlalu panjang untuk dikirim dalam 1 pesan, dilewati.');
      return { skipped: true, reason: 'message_too_long', count: 0 };
    }

    const sentIds = [];
    let sentMessages = 0;

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: digest.text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.description || `HTTP ${res.status}`);
      }
      sentMessages = 1;
      sentIds.push(...digest.ids);
      console.log(`[TELEGRAM] Digest terkirim (${sentIds.length} ditampilkan dari ${totalCount} kursus).`);
    } catch (err) {
      console.error('[TELEGRAM] Gagal mengirim digest:', err.message);
    }

    if (sentIds.length) {
      try {
        await pool.query(
          `UPDATE courses
              SET shared_to_tg = TRUE,
                  shared_to_tg_at = NOW()
            WHERE id = ANY($1::int[])`,
          [sentIds]
        );
      } catch (err) {
        console.error('[TELEGRAM] Gagal menandai kursus digest terkirim:', err.message);
      }
    }

    const summary = {
      skipped: false,
      total: totalCount,
      shown: sentIds.length,
      sentCourses: sentIds.length,
      sentMessages,
      totalMessages: 1,
      truncated: digest.truncated,
      failed: sentMessages === 0,
    };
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
