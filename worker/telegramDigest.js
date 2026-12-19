/**
 * Pengirim rekap kursus gratis baru ke grup Telegram via Bot API resmi.
 * Pesan berformat HTML, tiap judul kursus berupa link slug SEO, dan daftar
 * dibatasi maksimal 18 kursus agar nyaman dibaca di layar HP.
 */

const { buildCourseSlug } = require('./slug');

const MAX_MESSAGE_LENGTH = 4096;
const MAX_RECAP_COURSES = 18;
const ENROLL_URL = 'https://coursehub.web.id';
const RECAP_HEADER = '<b>📚 Rekap Kursus Gratis Baru — CourseHub</b>';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPlatform(value = '') {
  const platform = String(value || '').trim().toLowerCase();
  if (platform === 'udemy') return 'Udemy';
  if (platform === 'coursera') return 'Coursera';
  if (!platform) return 'CourseHub';
  return platform.charAt(0).toUpperCase() + platform.slice(1);
}

function buildCourseLink(courseOrId) {
  const isObject = courseOrId && typeof courseOrId === 'object';
  const id = isObject ? courseOrId.id : courseOrId;
  const title = isObject ? courseOrId.title : '';
  return `${ENROLL_URL}/course/${buildCourseSlug(title || 'Untitled Course', id)}`;
}

function buildFooter(remaining) {
  const link = `<a href="${ENROLL_URL}">${ENROLL_URL}</a>`;
  const lines = [`Klaim &amp; cari kelas lainnya di: ${link}`];
  if (remaining > 0) {
    lines.push(`Dan ${remaining} kelas lainnya tersedia di web. ${link}`);
  }
  return lines.join('\n');
}

function buildEntry(entry, num) {
  const title = String(entry.title || '').trim() || '(tanpa judul)';
  const link = buildCourseLink(entry);
  return `${num}. <a href="${escapeHtml(link)}">${escapeHtml(title)}</a>\nPlatform: ${escapeHtml(formatPlatform(entry.platform))}`;
}

function buildMessage(entries, continued = false, footer = '') {
  const header = continued ? `${RECAP_HEADER} (lanjutan)` : RECAP_HEADER;
  const body = entries.map((entry) => buildEntry(entry, entry.num)).join('\n\n');
  const footerBlock = footer ? `\n\n${footer}` : '';
  return `${header}\n\n${body}${footerBlock}`;
}

/**
 * Pastikan satu entri (walau judulnya sangat panjang) tetap muat dalam satu pesan.
 */
function fitSingleEntry(entry, continued, maxLength = MAX_MESSAGE_LENGTH) {
  const originalTitle = String(entry.title || '').trim() || '(tanpa judul)';
  let fitted = { ...entry, title: originalTitle };
  let message = buildMessage([fitted], continued);
  if (message.length <= maxLength) {
    return { fitted, message };
  }

  let low = 0;
  let high = originalTitle.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidateTitle =
      mid >= originalTitle.length
        ? originalTitle
        : `${originalTitle.slice(0, Math.max(0, mid - 3)).trimEnd()}...`;
    const candidate = { ...entry, title: candidateTitle || '(tanpa judul)' };
    if (buildMessage([candidate], continued).length <= maxLength) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  const truncated =
    low >= originalTitle.length
      ? originalTitle
      : `${originalTitle.slice(0, Math.max(0, low - 3)).trimEnd()}...`;
  fitted = { ...entry, title: truncated || '(tanpa judul)' };
  message = buildMessage([fitted], continued);
  return { fitted, message };
}

/**
 * Pecah daftar kursus menjadi beberapa pesan <= 4096 karakter.
 * Maksimal 18 kursus ditampilkan; sisanya dilaporkan di footer.
 */
function buildRecapChunks(courses, options = {}) {
  const allCourses = (courses || []).filter(
    (course) => course && course.id !== undefined && course.id !== null
  );
  const totalCount = Math.max(Number(options.totalCount) || allCourses.length, allCourses.length);
  const selectedCourses = allCourses.slice(0, MAX_RECAP_COURSES);
  const entries = selectedCourses.map((course, index) => ({
    id: course.id,
    num: index + 1,
    title: String(course.title || '').trim() || '(tanpa judul)',
    platform: course.platform || 'udemy',
  }));

  const remaining = Math.max(0, totalCount - entries.length);
  const footer = buildFooter(remaining);
  const bodyLimit = Math.max(400, MAX_MESSAGE_LENGTH - footer.length - 2);

  const chunks = [];
  let current = [];

  const flush = () => {
    if (!current.length) return;
    chunks.push({
      ids: current.map((entry) => entry.id),
      text: buildMessage(current, chunks.length > 0),
    });
    current = [];
  };

  for (const entry of entries) {
    if (!current.length) {
      const { fitted } = fitSingleEntry(entry, chunks.length > 0, bodyLimit);
      current = [fitted];
      continue;
    }

    const candidate = [...current, entry];
    const message = buildMessage(candidate, chunks.length > 0);
    if (message.length > bodyLimit) {
      flush();
      const { fitted } = fitSingleEntry(entry, chunks.length > 0, bodyLimit);
      current = [fitted];
    } else {
      current = candidate;
    }
  }
  flush();

  if (chunks.length && footer) {
    chunks[chunks.length - 1].text = `${chunks[chunks.length - 1].text}\n\n${footer}`;
  }

  return chunks;
}

/**
 * Kirim rekap kursus baru ke grup Telegram.
 * Aman dipanggil dari worker: semua error ditangkap agar proses utama tetap berjalan.
 */
async function sendTelegramRecap(courses, pool = null, options = {}) {
  try {
    const validCourses = Array.isArray(courses)
      ? courses.filter((course) => course && course.id !== undefined && course.id !== null)
      : [];

    if (!validCourses.length) {
      return { skipped: true, reason: 'no_courses', count: 0, sentMessages: 0, sentCourses: 0 };
    }

    const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();

    if (!token || !chatId) {
      console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID kosong, pengiriman rekap dilewati.');
      return { skipped: true, reason: 'missing_config', count: validCourses.length };
    }

    const totalCount = Math.max(Number(options.totalCount) || validCourses.length, validCourses.length);
    const selectedCourses = validCourses.slice(0, MAX_RECAP_COURSES);
    const chunks = buildRecapChunks(selectedCourses, { totalCount });
    const sentIds = [];
    let sentMessages = 0;

    for (let i = 0; i < chunks.length; i += 1) {
      const chunk = chunks[i];
      const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: chunk.text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.description || `HTTP ${res.status}`);
        }
      } catch (err) {
        console.error(`[TELEGRAM] Gagal mengirim pesan ${i + 1}/${chunks.length}:`, err.message);
        break;
      }

      sentMessages += 1;
      sentIds.push(...chunk.ids);
      console.log(`[TELEGRAM] Pesan ${i + 1}/${chunks.length} terkirim (${chunk.ids.length} kursus).`);
    }

    if (pool && sentIds.length) {
      try {
        await pool.query(
          `UPDATE courses
              SET shared_to_tg = TRUE,
                  shared_to_tg_at = NOW()
            WHERE id = ANY($1::int[])`,
          [sentIds]
        );
      } catch (err) {
        console.error('[TELEGRAM] Gagal menandai kursus terkirim:', err.message);
      }
    }

    return {
      skipped: false,
      total: totalCount,
      displayed: selectedCourses.length,
      sentCourses: sentIds.length,
      sentMessages,
      totalMessages: chunks.length,
      failed: sentIds.length < selectedCourses.length,
    };
  } catch (err) {
    console.error('[TELEGRAM] Gagal mengirim rekap:', err.message);
    return { skipped: false, error: err.message, sentCourses: 0, sentMessages: 0 };
  }
}

/**
 * Kompatibilitas endpoint/cron digest: ambil kursus aktif yang belum pernah dibagikan,
 * lalu kirim sebagai rekap HTML yang sama.
 */
async function sendTelegramDigest(pool) {
  if (!pool) {
    return { skipped: true, reason: 'missing_pool', count: 0 };
  }

  const { rows } = await pool.query(
    `SELECT id, title, platform, COUNT(*) OVER() AS total_count
       FROM courses
      WHERE is_expired = FALSE
        AND COALESCE(shared_to_tg, FALSE) = FALSE
      ORDER BY created_at DESC
      LIMIT 60`
  );

  if (!rows.length) {
    console.log('[TELEGRAM] Tidak ada kursus aktif baru untuk dibagikan.');
    return { skipped: true, reason: 'no_courses', count: 0 };
  }

  const totalCount = Number(rows[0]?.total_count) || rows.length;
  return sendTelegramRecap(rows, pool, { totalCount });
}

module.exports = {
  sendTelegramDigest,
  sendTelegramRecap,
  buildRecapChunks,
  buildChunks: buildRecapChunks,
  buildCourseLink,
};
