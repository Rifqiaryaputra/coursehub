/**
 * Pengirim rekap daftar kursus aktif baru ke Telegram via Bot API resmi.
 * Pesan dikirim sebagai teks polos (tanpa parse_mode) agar aman dari karakter khusus.
 */

const MAX_MESSAGE_LENGTH = 4000;
const ENROLL_URL = 'https://course.boocyn.my.id';
const HASHTAGS = [
  '#freeonlinecourses',
  '#udemycourses',
  '#udemycoupons',
  '#freecourses',
  '#freeudemycourses',
  '#onlinecourseswithcertificates',
].join('\n');

function todayJakarta() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function buildMessage(count, dateStr, entries) {
  const header = `${count}+ Udemy Courses & Coupons Updated on ${dateStr} (ONLY 100 coupons Available for each course)`;
  const body = entries.map((entry) => `${entry.num}. ${entry.title}`).join('\n\n');
  return `${header}\n\nEnroll: ${ENROLL_URL}\n\n${body}\n\n${HASHTAGS}`;
}

/**
 * Pecah daftar kursus menjadi beberapa pesan <= 4000 karakter.
 * Pemecahan dilakukan antar nomor urut; nomor tetap berlanjut.
 */
function buildChunks(courses, dateStr) {
  const entries = courses.map((course, index) => ({
    id: course.id,
    num: index + 1,
    title: String(course.title || '').trim() || '(tanpa judul)',
  }));

  const chunks = [];
  let current = [];

  const flush = () => {
    if (!current.length) return;
    chunks.push({
      ids: current.map((entry) => entry.id),
      text: buildMessage(current.length, dateStr, current),
    });
    current = [];
  };

  const fitSingle = (entry) => {
    let fitted = entry;
    let msg = buildMessage(1, dateStr, [fitted]);
    if (msg.length > MAX_MESSAGE_LENGTH) {
      // Jaga-jaga judul sangat panjang: potong agar satu pesan tetap muat.
      const overhead = buildMessage(1, dateStr, [{ ...entry, title: '' }]).length;
      const allowed = Math.max(0, MAX_MESSAGE_LENGTH - overhead);
      fitted = { ...entry, title: entry.title.slice(0, allowed) };
      msg = buildMessage(1, dateStr, [fitted]);
    }
    return { fitted, msg };
  };

  for (const entry of entries) {
    if (!current.length) {
      current = [fitSingle(entry).fitted];
      continue;
    }

    const candidate = [...current, entry];
    const msg = buildMessage(candidate.length, dateStr, candidate);
    if (msg.length > MAX_MESSAGE_LENGTH) {
      flush();
      current = [fitSingle(entry).fitted];
    } else {
      current = candidate;
    }
  }
  flush();

  return chunks;
}

async function sendTelegramDigest(pool) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();

  if (!token || !chatId) {
    console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID kosong, pengiriman rekap dilewati.');
    return { skipped: true, reason: 'missing_config' };
  }

  const { rows } = await pool.query(
    `SELECT id, title
       FROM courses
      WHERE is_expired = FALSE
        AND COALESCE(shared_to_tg, FALSE) = FALSE
      ORDER BY created_at DESC
      LIMIT 40`
  );

  if (!rows.length) {
    console.log('[TELEGRAM] Tidak ada kursus aktif baru untuk dibagikan.');
    return { skipped: true, reason: 'no_courses', count: 0 };
  }

  const dateStr = todayJakarta();
  const chunks = buildChunks(rows, dateStr);
  const sentIds = [];
  let sentMessages = 0;

  for (let i = 0; i < chunks.length; i += 1) {
    const chunk = chunks[i];
    const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;

    let data;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: chunk.text,
          disable_web_page_preview: true,
        }),
      });
      data = await res.json().catch(() => ({}));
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

  if (sentIds.length) {
    await pool.query(
      `UPDATE courses
          SET shared_to_tg = TRUE,
              shared_to_tg_at = NOW()
        WHERE id = ANY($1::int[])`,
      [sentIds]
    );
  }

  return {
    skipped: false,
    total: rows.length,
    sentCourses: sentIds.length,
    sentMessages,
    totalMessages: chunks.length,
    failed: sentIds.length < rows.length,
  };
}

module.exports = { sendTelegramDigest, buildChunks };
