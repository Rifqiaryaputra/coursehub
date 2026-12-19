/**
 * CourseHub Auto-Scraper Multi-Sumber + Udemy Live Validation
 * -----------------------------------------------------------
 * Arsitektur 4 Lapis:
 *   1. Course Discovery (6 Sumber):
 *        - Course Soup (coursesoup.com)
 *        - FreeCourseToday (freecoursetoday.com)
 *        - UponCourse (uponcourse.website)
 *        - DiscUdemy (discudemy.com)
 *        - Real.Discount CDN API (cdn.real.discount)
 *        - Channel Telegram Publik (udemyoff, tutorialbar_udemy_coupons, coursecouponclub)
 *   2. Data Normalization & Deduplication (berdasarkan Udemy slug)
 *   3. Udemy Live Validation via `impit` (TLS Chrome/Firefox) -> verifikasi harga $0 & metadata asli
 *   4. PostgreSQL Storage + Translation Cache (hemat kuota Google Translate & MyMemory)
 */

const cheerio = require('cheerio');
const crypto = require('crypto');
const net = require('net');
const dns = require('dns');
const { sendTelegramRecap } = require('./telegramDigest');

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// Kuota awal konsisten (bukan acak) bila Udemy tidak mengekspos `uses_remaining`
const DEFAULT_COUPON_SLOTS = 100;

/* =====================================================================
 * UTILITAS UMUM, NORMALISASI & EKSTRAKSI URL UDEMY
 * ===================================================================== */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Hanya mengizinkan URL https: untuk data yang disajikan/disimpan.
 */
function sanitizeHttpsUrl(value, fallback = '') {
  try {
    const parsed = new URL(String(value || '').trim());
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {}
  return fallback;
}

/* =====================================================================
 * PROTEKSI SSRF UNTUK REDIRECT KELUAR (resolveRedirectToUdemy)
 * ===================================================================== */

const BLOCKED_HOSTNAMES = new Set(['localhost', 'db', 'web', 'worker', 'host.docker.internal', 'metadata.google.internal']);

function isPrivateIPv4(ip) {
  const parts = String(ip).split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIPv6(ip) {
  const host = String(ip).toLowerCase().split('%')[0];
  if (host === '::1' || host === '::') return true;
  if (host.startsWith('::ffff:')) {
    const mapped = host.slice(7);
    if (net.isIP(mapped) === 4) return isPrivateIPv4(mapped);
  }
  if (/^f[cd]/.test(host)) return true;
  if (/^fe[89ab]/.test(host)) return true;
  return false;
}

function isBlockedHostname(hostname) {
  const host = String(hostname || '')
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '');
  if (!host) return true;
  if (BLOCKED_HOSTNAMES.has(host)) return true;
  if (host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return true;
  if (net.isIP(host) === 4) return isPrivateIPv4(host);
  if (net.isIP(host) === 6) return isPrivateIPv6(host);
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return true;
  return false;
}

function validateOutboundHttpUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || ''));
  } catch {
    throw new Error('URL redirect tidak valid');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Protokol URL ditolak: ${parsed.protocol}`);
  }
  if (parsed.username || parsed.password) {
    throw new Error('URL dengan kredensial ditolak');
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error(`Host lokal/privat ditolak: ${parsed.hostname}`);
  }
  return parsed;
}

async function assertSafeOutboundUrl(rawUrl) {
  const parsed = validateOutboundHttpUrl(rawUrl);
  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!net.isIP(host)) {
    const addresses = await dns.promises.lookup(host, { all: true, verbatim: true });
    if (!Array.isArray(addresses) || addresses.length === 0) {
      throw new Error('Host tidak dapat di-resolve');
    }
    if (addresses.some((entry) => isBlockedHostname(entry.address))) {
      throw new Error(`Host ${host} mengarah ke alamat lokal/privat`);
    }
  }
  return parsed;
}

function cleanText(text = '', maxLen = 240) {
  const cleaned = String(text || '')
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen - 3).trim() + '...';
}

function normalizeCategory(rawCategory = '') {
  const cat = String(rawCategory || '').toLowerCase();
  if (
    cat.includes('business') ||
    cat.includes('marketing') ||
    cat.includes('management') ||
    cat.includes('entrepreneur') ||
    cat.includes('hr') ||
    cat.includes('leadership') ||
    cat.includes('sales') ||
    cat.includes('seo') ||
    cat.includes('real estate')
  ) {
    return 'Business';
  }
  if (
    cat.includes('finance') ||
    cat.includes('accounting') ||
    cat.includes('trading') ||
    cat.includes('invest') ||
    cat.includes('crypto') ||
    cat.includes('economics') ||
    cat.includes('bond') ||
    cat.includes('credit')
  ) {
    return 'Finance & Accounting';
  }
  if (
    cat.includes('health') ||
    cat.includes('fitness') ||
    cat.includes('lifestyle') ||
    cat.includes('wellness') ||
    cat.includes('yoga') ||
    cat.includes('nutrition') ||
    cat.includes('personal development')
  ) {
    return 'Health & Fitness';
  }
  if (
    cat.includes('office') ||
    cat.includes('excel') ||
    cat.includes('productivity') ||
    cat.includes('powerpoint') ||
    cat.includes('word') ||
    cat.includes('sap') ||
    cat.includes('notion')
  ) {
    return 'Office Productivity';
  }
  if (
    cat.includes('design') ||
    cat.includes('photo') ||
    cat.includes('video') ||
    cat.includes('photoshop') ||
    cat.includes('figma') ||
    cat.includes('illustrator') ||
    cat.includes('blender') ||
    cat.includes('3d') ||
    cat.includes('ui/ux') ||
    cat.includes('graphic')
  ) {
    return 'Design';
  }
  return 'IT & Software';
}

function normalizeLanguage(rawLang = '') {
  const l = String(rawLang || '').trim().toLowerCase();
  if (!l || l.startsWith('en')) return 'English';
  if (l.startsWith('id') || l.includes('indones')) return 'Indonesian';
  if (l.startsWith('es') || l.includes('span') || l.includes('españ')) return 'Spanish';
  if (l.startsWith('ar') || l.includes('arab')) return 'Arabic';
  if (l.startsWith('pt') || l.includes('portug')) return 'Portuguese';
  if (l.startsWith('de') || l.includes('german') || l.includes('deutsch')) return 'German';
  if (l.startsWith('fr') || l.includes('french') || l.includes('franç')) return 'French';
  if (l.startsWith('tr') || l.includes('turk')) return 'Turkish';
  if (l.startsWith('hi') || l.includes('hindi')) return 'Hindi';
  if (l.startsWith('ru') || l.includes('russ')) return 'Russian';
  if (l.startsWith('ja') || l.includes('japan')) return 'Japanese';
  if (l.startsWith('it') || l.includes('ital')) return 'Italian';
  return cleanText(rawLang, 30) || 'English';
}

function normalizeLevel(rawLevel = '') {
  const lv = String(rawLevel || '').toLowerCase();
  if (lv.includes('beginner') || lv.includes('pemula')) return 'Beginner';
  if (lv.includes('intermediate') || lv.includes('menengah')) return 'Intermediate';
  if (lv.includes('expert') || lv.includes('advanced') || lv.includes('mahir')) return 'Expert';
  return 'All Levels';
}

function parseRating(val, fallback = 0) {
  const num = Number(String(val ?? '').replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num) || num <= 0 || num > 5) {
    return Number(fallback).toFixed(2);
  }
  return Math.min(5, Math.max(0, num)).toFixed(2);
}

function parseDuration(val, fallback = 3.0) {
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    // Jika dari estimated_content_length Udemy (dalam detik atau menit)
    const hours = val > 200 ? val / 60 : val;
    return Math.min(999, Math.max(0.5, hours)).toFixed(1);
  }
  const str = String(val || '').toLowerCase();
  const minMatch = str.match(/(\d+(?:\.\d+)?)\s*min/);
  if (minMatch) {
    const hours = Math.max(0.5, parseFloat(minMatch[1]) / 60);
    return hours.toFixed(1);
  }
  const hrMatch = str.match(/(\d+(?:\.\d+)?)/);
  if (hrMatch) {
    const hours = parseFloat(hrMatch[1]);
    if (Number.isFinite(hours) && hours > 0) {
      return Math.min(999, Math.max(0.5, hours)).toFixed(1);
    }
  }
  return Number(fallback).toFixed(1);
}

function createSlug(text = '') {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (base) return base;
  const hash = crypto.createHash('md5').update(String(text || Date.now())).digest('hex').slice(0, 12);
  return `course-${hash}`;
}

function extractUdemySlug(udemyUrl = '') {
  try {
    const parsed = new URL(udemyUrl);
    if (!parsed.hostname.includes('udemy.com')) return '';
    const match = parsed.pathname.match(/\/course\/([^/?#]+)/i);
    return match ? match[1].toLowerCase() : '';
  } catch {
    const match = String(udemyUrl || '').match(/udemy\.com\/course\/([a-z0-9-]+)/i);
    return match ? match[1].toLowerCase() : '';
  }
}

function extractCouponCode(udemyUrl = '') {
  try {
    const parsed = new URL(udemyUrl);
    return (
      parsed.searchParams.get('couponCode') ||
      parsed.searchParams.get('couponcode') ||
      parsed.searchParams.get('discountCode') ||
      ''
    ).trim();
  } catch {
    const match = String(udemyUrl || '').match(/(?:couponCode|discountCode)=([a-zA-Z0-9._-]+)/i);
    return match ? match[1].trim() : '';
  }
}

function buildCanonicalUdemyUrl(udemySlug, couponCode, fallbackUrl = '') {
  if (udemySlug && couponCode) {
    return `https://www.udemy.com/course/${udemySlug}/?couponCode=${encodeURIComponent(couponCode)}`;
  }
  return fallbackUrl;
}

/**
 * Mengekstrak seluruh URL Udemy berkupon dari HTML/JSON mentah,
 * termasuk link yang terbungkus URL afiliasi (impact.com, pxf.io, linksynergy, ?u=..., ?murl=...).
 */
function extractAllUdemyLinksFromRaw(rawText = '') {
  const normalized = String(rawText || '')
    .replace(/\\\//g, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/&amp;/gi, '&');

  const found = new Set();

  // 1. Link Udemy langsung
  const directRegex =
    /https?:\/\/(?:www\.)?udemy\.com\/course\/[a-z0-9-]+\/?\?[^"'\s<>\\]*couponCode=[a-zA-Z0-9._-]+/gi;
  for (const m of normalized.match(directRegex) || []) {
    found.add(m);
  }

  // 2. Link Udemy ter-encode di dalam URL afiliasi (misal impact.com ?u=https%3A%2F%2Fwww.udemy.com...)
  const encodedRegex =
    /https?%3A%2F%2F(?:www\.)?udemy\.com%2Fcourse%2F[a-z0-9-]+[^"'\s<>\\&]*/gi;
  for (const m of normalized.match(encodedRegex) || []) {
    try {
      let decoded = decodeURIComponent(m);
      // Tangani double-encoding bila ada
      if (decoded.includes('%3F') || decoded.includes('%3D')) {
        decoded = decodeURIComponent(decoded);
      }
      if (/udemy\.com\/course\/[a-z0-9-]+/i.test(decoded) && /couponCode=/i.test(decoded)) {
        found.add(decoded);
      }
    } catch {}
  }

  return [...found];
}

/* =====================================================================
 * SMART HTTP FETCHER (Impit TLS Chrome/Firefox -> Fallback Node Fetch)
 * ===================================================================== */

let impitClientsCache = null;

async function getImpitClients() {
  if (impitClientsCache) return impitClientsCache;
  const clients = [];
  try {
    const mod = await import('impit');
    const Impit = mod.Impit || mod.default?.Impit || mod.default;
    if (typeof Impit === 'function') {
      for (const browser of ['chrome', 'firefox']) {
        try {
          clients.push({
            name: `impit/${browser}`,
            client: new Impit({ browser, timeout: 12000 }),
          });
        } catch {}
      }
    }
  } catch (err) {
    console.warn('[IMPIT] Gagal memuat library impit, memakai fetch standar:', err.message);
  }
  impitClientsCache = clients;
  return clients;
}

const HOST_LAST_REQUEST = new Map();
const HOST_MIN_INTERVAL_MS = 650;

/**
 * Menjaga jeda minimal antar request ke domain yang sama agar terhindar dari rate-limit.
 */
async function waitForHostSlot(url) {
  const host = new URL(url).hostname;
  const previous = HOST_LAST_REQUEST.get(host) || 0;
  const waitMs = Math.max(0, HOST_MIN_INTERVAL_MS - (Date.now() - previous));
  if (waitMs) await sleep(waitMs);
  HOST_LAST_REQUEST.set(host, Date.now());
}

/**
 * Melakukan HTTP request via fetch dengan auto-retry & exponential backoff untuk status sementara.
 */
async function requestWithRetry(url, options = {}, attempts = 3) {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt++) {
    await waitForHostSlot(url);

    try {
      const res = await fetch(url, {
        ...options,
        redirect: 'follow',
        signal: AbortSignal.timeout(options.timeout || 15000),
      });

      if (res.ok) return res;

      const retryable = [408, 425, 429, 500, 502, 503, 504].includes(res.status);
      if (!retryable || attempt === attempts - 1) {
        throw new Error(`HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`);
      }

      const retryAfter = Number(res.headers.get('retry-after'));
      await sleep(
        Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 15000)
          : Math.min(1000 * (2 ** attempt), 8000)
      );
    } catch (err) {
      lastError = err;
      const statusMatch = String(err.message || '').match(/^HTTP (\d+)/);
      if (statusMatch && ![408, 425, 429, 500, 502, 503, 504].includes(Number(statusMatch[1]))) {
        break;
      }
      if (attempt === attempts - 1) break;
      await sleep(Math.min(700 * (2 ** attempt), 5000));
    }
  }

  throw lastError || new Error('Request gagal setelah beberapa percobaan');
}

async function smartFetchText(url, extraHeaders = {}) {
  // Header dasar tanpa User-Agent manual agar impit memakai User-Agent yang cocok dengan TLS browser-nya
  const baseHeaders = {
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    ...extraHeaders,
  };

  // Prioritas 1: impit (menembus proteksi TLS ringan dengan retry & rate-limit per host)
  const clients = await getImpitClients();
  for (const { client } of clients) {
    for (let attempt = 0; attempt < 2; attempt++) {
      await waitForHostSlot(url);
      try {
        const res = await client.fetch(url, { headers: baseHeaders, timeout: 15000 });
        if (res.ok) return await res.text();
        if (![408, 425, 429, 500, 502, 503, 504].includes(res.status)) {
          break;
        }
      } catch (err) {
        if (attempt === 1) {
          console.warn(`[HTTP] impit gagal untuk ${new URL(url).hostname}:`, err.message);
        }
      }
      await sleep(Math.min(600 * (2 ** attempt), 3000));
    }
  }

  // Prioritas 2: fetch bawaan Node.js (memakai User-Agent browser manual + auto-retry)
  const res = await requestWithRetry(
    url,
    { headers: { 'User-Agent': BROWSER_UA, ...baseHeaders } },
    3
  );
  return await res.text();
}

/**
 * Mengikuti link redirect/keluar (misal /out/, /go/, atau link impact.com) hingga menemukan URL Udemy valid.
 */
async function resolveRedirectToUdemy(url) {
  const canonicalFrom = (candidateUrl) => {
    const slug = extractUdemySlug(candidateUrl);
    const coupon = extractCouponCode(candidateUrl);
    if (!slug || !coupon) return '';
    return sanitizeHttpsUrl(buildCanonicalUdemyUrl(slug, coupon, candidateUrl), '');
  };

  // Cek dulu apakah URL sudah mengandung link Udemy ter-encode di query param
  const embedded = extractAllUdemyLinksFromRaw(url);
  if (embedded.length > 0) {
    const safeEmbedded = canonicalFrom(embedded[0]);
    if (safeEmbedded) return safeEmbedded;
  }

  let currentUrl = String(url || '');
  try {
    for (let hop = 0; hop <= 5; hop++) {
      // Validasi protokol + blokir host/IP lokal/privat sebelum request & DNS lookup
      const safeUrl = await assertSafeOutboundUrl(currentUrl);
      await waitForHostSlot(safeUrl.toString());

      const res = await fetch(safeUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (res.status >= 300 && res.status < 400) {
        try {
          await res.body?.cancel();
        } catch {}
        const location = res.headers.get('location');
        if (!location) throw new Error(`Redirect tanpa Location (HTTP ${res.status})`);
        const nextUrl = new URL(location, safeUrl).toString();
        validateOutboundHttpUrl(nextUrl);
        currentUrl = nextUrl;
        continue;
      }

      if (!res.ok) {
        try {
          await res.body?.cancel();
        } catch {}
        throw new Error(`HTTP ${res.status}`);
      }

      const finalUrl = String(res.url || safeUrl.toString());
      validateOutboundHttpUrl(finalUrl);
      const finalSafe = canonicalFrom(finalUrl);
      if (finalSafe && /(^|\.)udemy\.com$/i.test(new URL(finalSafe).hostname)) return finalSafe;

      const links = extractAllUdemyLinksFromRaw(await res.text());
      const found = links.find((link) => {
        try {
          return (
            /(^|\.)udemy\.com$/i.test(new URL(link).hostname) &&
            !!extractUdemySlug(link) &&
            !!extractCouponCode(link)
          );
        } catch {
          return false;
        }
      });
      return found ? canonicalFrom(found) : '';
    }
    console.warn(`[REDIRECT] Terlalu banyak redirect untuk ${url}`);
    return '';
  } catch (err) {
    console.warn(`[REDIRECT] Gagal menyelesaikan ${url}:`, err.message);
    return '';
  }
}

/* =====================================================================
 * PENERJEMAH BATCH HEMAT KUOTA (Google Translate -> Fallback MyMemory)
 * ===================================================================== */

let translateWarnLogged = false;

const LANG_TO_ISO = {
  english: 'en',
  indonesian: 'id',
  spanish: 'es',
  arabic: 'ar',
  portuguese: 'pt',
  german: 'de',
  french: 'fr',
  turkish: 'tr',
  italian: 'it',
  russian: 'ru',
  japanese: 'ja',
  hindi: 'hi',
  chinese: 'zh-CN',
  korean: 'ko',
};

function detectIsoLanguage(text = '', declaredLang = '') {
  const key = String(declaredLang || '').trim().toLowerCase();
  if (LANG_TO_ISO[key]) return LANG_TO_ISO[key];
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja';
  if (/[ñ¿¡áéíóú]/i.test(text)) return 'es';
  return 'en';
}

async function translateRawToIndonesian(text, srcIso) {
  const input = String(text || '').trim();
  if (!input || srcIso === 'id') return input;

  // Lapis 1 & 2: Google Translate (rotasi client)
  for (const client of ['gtx', 'dict-chrome-ex']) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=${client}&sl=${encodeURIComponent(srcIso)}&tl=id&dt=t&q=${encodeURIComponent(input)}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = await res.json();
        const translated = Array.isArray(data?.[0])
          ? data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('').trim()
          : '';
        if (translated && translated.toLowerCase() !== input.toLowerCase()) {
          return translated;
        }
      } else if (client === 'gtx' && !translateWarnLogged) {
        console.warn(`[TRANSLATE] Google Translate HTTP ${res.status}, beralih ke cadangan MyMemory...`);
        translateWarnLogged = true;
      }
    } catch (err) {
      if (client === 'gtx' && !translateWarnLogged) {
        console.warn('[TRANSLATE] Google Translate error:', err.message);
        translateWarnLogged = true;
      }
    }
  }

  // Lapis 3 (Cadangan): MyMemory API (kuota 10x lebih besar dengan parameter email `de`)
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input.slice(0, 480))}&langpair=${encodeURIComponent(srcIso)}|id&de=coursehub@boocyn.my.id`;
    const res = await fetch(mmUrl, {
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = await res.json();
      const translated = String(data?.responseData?.translatedText || '').trim();
      if (
        translated &&
        !/MYMEMORY WARNING|QUERY LENGTH LIMIT|PLEASE SELECT TWO DISTINCT/i.test(translated)
      ) {
        return translated;
      }
    }
  } catch {}

  return input;
}

async function translateToIndonesian(text, declaredLang = '') {
  const input = cleanText(text, 420);
  if (!input) return '';
  const srcIso = detectIsoLanguage(input, declaredLang);
  return await translateRawToIndonesian(input, srcIso);
}

async function translateBatchToIndonesian(items = [], declaredLang = '') {
  const cleaned = items.map((x) => cleanText(x, 260));
  const combinedSample = cleaned.filter(Boolean).join(' ');
  if (!combinedSample) return cleaned;

  const srcIso = detectIsoLanguage(combinedSample, declaredLang);
  if (srcIso === 'id') return cleaned;

  const payload = cleaned.join('\n');
  if (payload.length <= 480) {
    const translatedBlock = await translateRawToIndonesian(payload, srcIso);
    const lines = translatedBlock
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === cleaned.length) {
      return lines;
    }
  }

  const output = [];
  for (const item of cleaned) {
    output.push(await translateRawToIndonesian(item, srcIso));
    await sleep(220);
  }
  return output;
}

/* =====================================================================
 * LAYER 3: UDEMY LIVE VALIDATION (Harga $0, Kupon & Metadata Asli)
 * ===================================================================== */

let udemySuccessLogged = false;
let udemyWarnLogged = false;

async function udemyApiGetJson(url) {
  const clients = await getImpitClients();
  const headers = {
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    Referer: 'https://www.udemy.com/',
  };

  for (const { name, client } of clients) {
    try {
      const res = await client.fetch(url, { headers });
      if (res.ok) {
        if (!udemySuccessLogged) {
          console.log(`[UDEMY] Validasi live berhasil via ${name}!`);
          udemySuccessLogged = true;
        }
        return await res.json();
      }
      if (res.status === 404) return null;
    } catch {}
  }

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': BROWSER_UA, ...headers },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return await res.json();
    if (res.status === 403 && !udemyWarnLogged) {
      console.warn('[UDEMY] API 2.0 diblokir Cloudflare (HTTP 403) — memakai metadata aggregator.');
      udemyWarnLogged = true;
    }
  } catch {}

  return null;
}

/**
 * Memverifikasi metadata lengkap & status kupon langsung dari Udemy.
 * Tidak mempercayai klaim "100% Free" dari aggregator sebelum dicek ke Udemy.
 */
async function syncWithUdemyLive(udemySlug, couponCode) {
  if (!udemySlug) return null;

  const fields = [
    'id',
    'title',
    'headline',
    'visible_instructors',
    'rating',
    'avg_rating',
    'avg_rating_recent',
    'num_subscribers',
    'content_info_short',
    'estimated_content_length',
    'locale',
    'instructional_level_simple',
    'primary_category',
    'image_480x270',
    'what_you_will_learn_data',
    'is_practice_test_course',
  ].join(',');

  const metaUrl = `https://www.udemy.com/api-2.0/courses/${encodeURIComponent(udemySlug)}/?fields[course]=${fields}`;
  const meta = await udemyApiGetJson(metaUrl);
  if (!meta || !meta.id) return null;

  const instructors = Array.isArray(meta.visible_instructors)
    ? meta.visible_instructors
        .map((i) => i.display_name || i.title)
        .filter(Boolean)
        .join(', ')
    : '';

  const highlightsRaw = Array.isArray(meta.what_you_will_learn_data?.items)
    ? meta.what_you_will_learn_data.items.map((pt) => cleanText(pt, 160)).filter(Boolean)
    : [];

  const durationVal = meta.content_info_short
    ? parseDuration(meta.content_info_short, 3.0)
    : parseDuration(Number(meta.estimated_content_length || 0), 3.0);

  const liveData = {
    title: cleanText(meta.title || '', 150),
    description_en: cleanText(meta.headline || '', 260),
    instructor: cleanText(instructors, 140),
    rating: parseRating(meta.avg_rating_recent || meta.avg_rating || meta.rating, 0),
    students_num: String(Number(meta.num_subscribers || 0)),
    duration: durationVal,
    language: normalizeLanguage(meta.locale?.simple_english_title || meta.locale?.title || meta.locale?.locale),
    level: normalizeLevel(meta.instructional_level_simple || ''),
    category: meta.primary_category?.title ? normalizeCategory(meta.primary_category.title) : '',
    image: meta.image_480x270 || '',
    highlights_en: highlightsRaw.slice(0, 3),
    type: meta.is_practice_test_course ? 'practice' : 'course',
    is_expired: null,
    slots_left: null,
  };

  if (couponCode) {
    const pricingUrl =
      `https://www.udemy.com/api-2.0/course-landing-components/${meta.id}/me/` +
      `?components=purchase,price_text,redeem_coupon,discount_expiration` +
      `&discountCode=${encodeURIComponent(couponCode)}`;

    const pricing = await udemyApiGetJson(pricingUrl);
    if (pricing) {
      const pricingResult =
        pricing.purchase?.data?.pricing_result ||
        pricing.price_text?.data?.pricing_result ||
        null;

      const campaign = pricingResult?.campaign || null;
      const priceAmount = pricingResult?.price?.amount;
      const discountPercent = Number(pricingResult?.discount_percent || 0);
      const usesRemaining = Number(campaign?.uses_remaining);
      const campaignCode = String(campaign?.code || '').trim().toUpperCase();
      const targetCode = String(couponCode).trim().toUpperCase();

      if (pricingResult) {
        const isFreeNow =
          Number(priceAmount) === 0 &&
          (discountPercent >= 100 ||
            pricingResult.price?.price_string === 'Free' ||
            !campaignCode ||
            campaignCode === targetCode);

        if (isFreeNow) {
          liveData.is_expired = false;
          // Gunakan sisa kuota asli dari Udemy jika tersedia; jika tidak, pakai angka konsisten (bukan acak)
          liveData.slots_left =
            Number.isFinite(usesRemaining) && usesRemaining > 0
              ? Math.min(usesRemaining, 1000)
              : DEFAULT_COUPON_SLOTS;
        } else {
          liveData.is_expired = true;
          liveData.slots_left = 0;
        }
      }
    }
  }

  return liveData;
}

/* =====================================================================
 * LAYER 1: COURSE DISCOVERY (6 SUMBER PRIORITAS)
 * ===================================================================== */

/**
 * Helper pembuat item kandidat standar sebelum masuk ke tahap validasi Udemy.
 */
function createCandidate({ source, udemyUrl, title = '', desc = '', category = '', image = '', language = 'English', rating = '0', duration = '3.0', students_num = '0', instructor = 'Udemy Instructor' }) {
  const udemySlug = extractUdemySlug(udemyUrl);
  const couponCode = extractCouponCode(udemyUrl);
  if (!udemySlug || !couponCode) return null;

  const safeUrl = sanitizeHttpsUrl(buildCanonicalUdemyUrl(udemySlug, couponCode, udemyUrl), '');
  if (!safeUrl) return null;

  const safeTitle = cleanText(title || udemySlug.replace(/-/g, ' '), 150);
  return {
    source,
    udemySlug,
    slug: createSlug(udemySlug),
    title: safeTitle,
    description_en: cleanText(desc || 'Learn practical skills with this 100% free Udemy course.', 260),
    category: normalizeCategory(category || safeTitle),
    instructor: cleanText(instructor || 'Udemy Instructor', 120),
    rating: parseRating(rating, 0),
    duration: parseDuration(duration, 3.0),
    language: normalizeLanguage(language || 'English'),
    level: 'All Levels',
    students_num: String(students_num ?? '0'),
    highlights_en: [],
    coupon_code: couponCode,
    image: sanitizeHttpsUrl(image, ''),
    url: safeUrl,
  };
}

/**
 * Sumber 1: Course Soup (https://coursesoup.com/)
 * Prioritas tinggi — menampilkan kupon 100% gratis dengan verifikasi harga & link Udemy/Impact.
 */
async function fetchFromCourseSoup(limit = 14) {
  const results = [];
  const seen = new Set();

  try {
    const html = await smartFetchText('https://coursesoup.com/');

    // 1. Ekstrak langsung link Udemy / link affiliate Impact yang sudah ada di halaman utama
    for (const udemyUrl of extractAllUdemyLinksFromRaw(html)) {
      if (results.length >= limit) break;
      const item = createCandidate({ source: 'CourseSoup', udemyUrl });
      if (item && !seen.has(item.udemySlug)) {
        seen.add(item.udemySlug);
        results.push(item);
      }
    }

    // 2. Jika link Udemy ada di halaman detail kursus (misal /course/... atau /courses/...), telusuri 1 level
    if (results.length < limit) {
      const $ = cheerio.load(html);
      const detailUrls = [];
      const blocked = /^\/(guides|about|subscribe|contact|submit|instructors|privacy|terms|sitemap|category|categories|topics|topic|search|tag|deals)?\/?$/i;

      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;

        // Tangkap tombol affiliate / redirect langsung jika ada
        const text = $(el).text().trim().toLowerCase();
        if (text.includes('get it free') || href.includes('pxf.io') || href.includes('impact.com')) {
          const direct = extractAllUdemyLinksFromRaw(href);
          if (direct[0]) {
            const item = createCandidate({ source: 'CourseSoup', udemyUrl: direct[0] });
            if (item && !seen.has(item.udemySlug) && results.length < limit) {
              seen.add(item.udemySlug);
              results.push(item);
            }
            return;
          }
        }

        let fullUrl = '';
        if (href.startsWith('/')) {
          if (blocked.test(href) || /^\/(guides|category|topics|tag|page)\//i.test(href)) return;
          fullUrl = `https://coursesoup.com${href}`;
        } else if (href.includes('coursesoup.com/')) {
          try {
            const u = new URL(href);
            if (blocked.test(u.pathname) || /^\/(guides|category|topics|tag|page)\//i.test(u.pathname)) return;
            fullUrl = u.origin + u.pathname;
          } catch {
            return;
          }
        } else {
          return;
        }

        if (!detailUrls.includes(fullUrl)) detailUrls.push(fullUrl);
      });

      for (const detailUrl of detailUrls.slice(0, limit)) {
        if (results.length >= limit) break;
        try {
          const detailHtml = await smartFetchText(detailUrl);
          let udemyUrl = extractAllUdemyLinksFromRaw(detailHtml)[0] || '';

          if (!udemyUrl) {
            const $d = cheerio.load(detailHtml);
            const outboundHrefs = $d(
              'a[href*="udemy.com"], a[href*="pxf.io"], a[href*="impact.com"], a[href*="/go/"], a[href*="/out/"]'
            )
              .map((_, el) => $d(el).attr('href'))
              .get()
              .filter(Boolean);

            for (const outHref of outboundHrefs.slice(0, 5)) {
              const absOut = outHref.startsWith('http') ? outHref : `https://coursesoup.com${outHref}`;
              udemyUrl = await resolveRedirectToUdemy(absOut);
              if (udemyUrl) break;
            }
          }

          if (!udemyUrl) continue;
          const $d = cheerio.load(detailHtml);
          const item = createCandidate({
            source: 'CourseSoup',
            udemyUrl,
            title: $d('h1').first().text(),
            desc: $d('meta[name="description"]').attr('content') || '',
            image: $d('meta[property="og:image"]').attr('content') || '',
          });
          if (item && !seen.has(item.udemySlug)) {
            seen.add(item.udemySlug);
            results.push(item);
          }
          await sleep(200);
        } catch {}
      }
    }
  } catch (err) {
    console.warn('[SCRAPER] Sumber 1 (Course Soup) gagal:', err.message);
  }

  return results;
}

/**
 * Sumber 2: FreeCourseToday (https://freecoursetoday.com/)
 * Melewati kartu PAID & VOUCHERS, hanya mengambil kursus berlabel FREE / 100% OFF.
 */
async function fetchFromFreeCourseToday(limit = 14) {
  const results = [];
  const seen = new Set();

  try {
    const html = await smartFetchText('https://freecoursetoday.com/');

    // 1. Cek jika link Udemy sudah tertanam langsung di halaman utama
    for (const udemyUrl of extractAllUdemyLinksFromRaw(html)) {
      if (results.length >= limit) break;
      const item = createCandidate({ source: 'FreeCourseToday', udemyUrl });
      if (item && !seen.has(item.udemySlug)) {
        seen.add(item.udemySlug);
        results.push(item);
      }
    }

    // 2. Kumpulkan link kartu yang khusus bertanda FREE / 100% OFF (abaikan PAID & VOUCHERS)
    if (results.length < limit) {
      const $ = cheerio.load(html);
      const detailUrls = [];
      const blocked = /^\/(all-courses|courses|search|archive|articles|about|contact|privacy|terms|category|categories)?\/?$/i;

      $('a[href]').each((_, el) => {
        const $el = $(el);
        const cardText = ($el.closest('article, .card, li, div').text() || $el.text() || '').toUpperCase();
        // Abaikan kartu berbayar / affiliate voucher
        if (cardText.includes('VOUCHERS') || (cardText.includes('PAID') && !cardText.includes('100% OFF'))) {
          return;
        }

        const href = ($el.attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;

        let fullUrl = '';
        if (href.startsWith('/')) {
          if (blocked.test(href) || /^\/(articles|category|archive|tag)\//i.test(href)) return;
          fullUrl = `https://freecoursetoday.com${href}`;
        } else if (href.includes('freecoursetoday.com/')) {
          try {
            const u = new URL(href);
            if (blocked.test(u.pathname) || /^\/(articles|category|archive|tag)\//i.test(u.pathname)) return;
            fullUrl = u.origin + u.pathname;
          } catch {
            return;
          }
        } else {
          return;
        }

        if (!detailUrls.includes(fullUrl)) detailUrls.push(fullUrl);
      });

      for (const detailUrl of detailUrls.slice(0, limit)) {
        if (results.length >= limit) break;
        try {
          const detailHtml = await smartFetchText(detailUrl);
          let udemyUrl = extractAllUdemyLinksFromRaw(detailHtml)[0] || '';

          if (!udemyUrl) {
            const $d = cheerio.load(detailHtml);
            const outboundHrefs = $d(
              'a[href*="udemy.com"], a[href*="pxf.io"], a[href*="impact.com"], a[href*="/go/"], a[href*="/out/"]'
            )
              .map((_, el) => $d(el).attr('href'))
              .get()
              .filter(Boolean);

            for (const outHref of outboundHrefs.slice(0, 5)) {
              const absOut = outHref.startsWith('http') ? outHref : `https://freecoursetoday.com${outHref}`;
              udemyUrl = await resolveRedirectToUdemy(absOut);
              if (udemyUrl) break;
            }
          }

          if (!udemyUrl) continue;
          const $d = cheerio.load(detailHtml);
          const item = createCandidate({
            source: 'FreeCourseToday',
            udemyUrl,
            title: $d('h1').first().text(),
            desc: $d('meta[name="description"]').attr('content') || '',
            image: $d('meta[property="og:image"]').attr('content') || '',
          });
          if (item && !seen.has(item.udemySlug)) {
            seen.add(item.udemySlug);
            results.push(item);
          }
          await sleep(200);
        } catch {}
      }
    }
  } catch (err) {
    console.warn('[SCRAPER] Sumber 2 (FreeCourseToday) gagal:', err.message);
  }

  return results;
}

/**
 * Sumber 3: UponCourse (https://uponcourse.website/)
 * Memeriksa halaman utama & halaman detail kursus untuk link kupon Udemy aktif.
 */
async function fetchFromUponCourse(limit = 12) {
  const results = [];
  const seen = new Set();

  try {
    const html = await smartFetchText('https://uponcourse.website/');

    // 1. Cek jika link Udemy langsung tersedia di halaman utama / payload JSON
    for (const udemyUrl of extractAllUdemyLinksFromRaw(html)) {
      if (results.length >= limit) break;
      const item = createCandidate({ source: 'UponCourse', udemyUrl });
      if (item && !seen.has(item.udemySlug)) {
        seen.add(item.udemySlug);
        results.push(item);
      }
    }

    // 2. Ikuti link detail kursus 1 level
    if (results.length < limit) {
      const $ = cheerio.load(html);
      const detailUrls = [];
      const blocked = /^\/(about|contact|privacy|terms|category|categories|blog|faq|search|login|register)?\/?$/i;

      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;

        let fullUrl = '';
        if (href.startsWith('/')) {
          if (blocked.test(href) || /^\/(category|blog|tag|page)\//i.test(href)) return;
          fullUrl = `https://uponcourse.website${href}`;
        } else if (href.includes('uponcourse.website/')) {
          try {
            const u = new URL(href);
            if (blocked.test(u.pathname) || /^\/(category|blog|tag|page)\//i.test(u.pathname)) return;
            fullUrl = u.origin + u.pathname;
          } catch {
            return;
          }
        } else {
          return;
        }

        if (!detailUrls.includes(fullUrl)) detailUrls.push(fullUrl);
      });

      for (const detailUrl of detailUrls.slice(0, limit)) {
        if (results.length >= limit) break;
        try {
          const detailHtml = await smartFetchText(detailUrl);
          let udemyUrl = extractAllUdemyLinksFromRaw(detailHtml)[0] || '';

          if (!udemyUrl) {
            const $d = cheerio.load(detailHtml);
            const outboundHrefs = $d(
              'a[href*="udemy.com"], a[href*="pxf.io"], a[href*="impact.com"], a[href*="/go/"], a[href*="/out/"]'
            )
              .map((_, el) => $d(el).attr('href'))
              .get()
              .filter(Boolean);

            for (const outHref of outboundHrefs.slice(0, 5)) {
              const absOut = outHref.startsWith('http') ? outHref : `https://uponcourse.website${outHref}`;
              udemyUrl = await resolveRedirectToUdemy(absOut);
              if (udemyUrl) break;
            }
          }

          if (!udemyUrl) continue;
          const $d = cheerio.load(detailHtml);
          const item = createCandidate({
            source: 'UponCourse',
            udemyUrl,
            title: $d('h1').first().text(),
            desc: $d('meta[name="description"]').attr('content') || '',
            image: $d('meta[property="og:image"]').attr('content') || '',
          });
          if (item && !seen.has(item.udemySlug)) {
            seen.add(item.udemySlug);
            results.push(item);
          }
          await sleep(200);
        } catch {}
      }
    }
  } catch (err) {
    console.warn('[SCRAPER] Sumber 3 (UponCourse) gagal:', err.message);
  }

  return results;
}

/**
 * Sumber 4: DiscUdemy (https://www.discudemy.com/all)
 */
async function fetchFromDiscUdemy(limit = 12) {
  const results = [];
  try {
    const html = await smartFetchText('https://www.discudemy.com/all');
    const $ = cheerio.load(html);
    const items = [];

    $('section.card').each((_, card) => {
      const linkEl = $(card).find('a.card-header').first();
      const href = linkEl.attr('href');
      const title = cleanText(linkEl.text(), 150);
      const langLabel = cleanText($(card).find('.label').first().text(), 40);
      const desc = cleanText($(card).find('.description').text(), 260);
      const image =
        $(card).find('amp-img, img').first().attr('src') ||
        $(card).find('amp-img, img').first().attr('data-src') ||
        '';

      if (href && title) {
        const slugPart = href.split('/').filter(Boolean).pop();
        if (slugPart && !items.some((x) => x.slugPart === slugPart)) {
          items.push({ slugPart, title, langLabel, desc, image });
        }
      }
    });

    for (const item of items.slice(0, limit)) {
      try {
        const goUrl = `https://www.discudemy.com/go/${encodeURIComponent(item.slugPart)}`;
        const goHtml = await smartFetchText(goUrl);
        const $g = cheerio.load(goHtml);

        let udemyUrl = '';
        $g('a[href*="udemy.com/course/"]').each((_, a) => {
          const href = $g(a).attr('href') || '';
          if (href.includes('couponCode=') || !udemyUrl) {
            udemyUrl = href;
          }
        });

        const candidate = createCandidate({
          source: 'DiscUdemy',
          udemyUrl,
          title: item.title,
          desc: item.desc,
          language: item.langLabel,
          image: item.image,
        });
        if (candidate) results.push(candidate);
        await sleep(220);
      } catch (err) {
        console.warn('[SCRAPER] Gagal baca detail DiscUdemy:', err.message);
      }
    }
  } catch (err) {
    console.warn('[SCRAPER] Sumber 4 (DiscUdemy) gagal:', err.message);
  }
  return results;
}

/**
 * Sumber 5: Real.Discount CDN API
 */
async function fetchFromRealDiscountCDN(limit = 16) {
  const results = [];
  try {
    const endpoint = `https://cdn.real.discount/api/courses?page=1&limit=${limit}&sortBy=sale_start&store=Udemy&freeOnly=true`;
    const rawText = await smartFetchText(endpoint, { Accept: 'application/json' });
    const data = JSON.parse(rawText);
    const items = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.results)
        ? data.results
        : Array.isArray(data)
          ? data
          : [];

    for (const item of items) {
      const rawUrl = item.url || item.udemy_url || '';
      if (!rawUrl.includes('udemy.com/course/')) continue;
      if (item.sale_price !== undefined && Number(item.sale_price) > 0) continue;

      const candidate = createCandidate({
        source: 'Real.Discount',
        udemyUrl: rawUrl,
        title: item.name || item.title || '',
        desc: item.short_description || item.shoer_description || item.description || '',
        category: item.category || item.subcategory || '',
        instructor: item.instructor || 'Udemy Instructor',
        rating: item.rating,
        duration: item.duration || item.lectures,
        language: item.language || 'English',
        students_num: String(Number(item.views || 0)),
        image: item.image || '',
      });
      if (candidate) results.push(candidate);
    }
  } catch (err) {
    console.warn('[SCRAPER] Sumber 5 (Real.Discount CDN) gagal:', err.message);
  }
  return results;
}

/**
 * Sumber 6: Channel Telegram Publik (HTML statis tanpa Cloudflare)
 */
async function fetchFromTelegramChannels(limit = 14) {
  const channels = ['udemyoff', 'tutorialbar_udemy_coupons', 'coursecouponclub'];
  const results = [];
  const seen = new Set();

  for (const channel of channels) {
    if (results.length >= limit) break;
    try {
      const html = await smartFetchText(`https://t.me/s/${channel}`);
      const $ = cheerio.load(html);
      const messages = $('.tgme_widget_message').get().reverse();

      for (const msg of messages) {
        if (results.length >= limit) break;
        const $msg = $(msg);
        const msgHtml = $msg.html() || '';

        let udemyUrl = '';
        $msg.find('a[href*="udemy.com/course/"]').each((_, a) => {
          const href = $(a).attr('href') || '';
          if (href.includes('couponCode=') && !udemyUrl) {
            udemyUrl = href;
          }
        });

        if (!udemyUrl) {
          udemyUrl = extractAllUdemyLinksFromRaw(msgHtml)[0] || '';
        }

        const rawLines = ($msg.find('.tgme_widget_message_text').text() || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const titleCandidate =
          rawLines.find((l) => !l.startsWith('http') && l.length > 8)?.replace(/^🔥?\s*100%\s*OFF:?\s*/i, '') || '';

        const styleAttr = $msg.find('.tgme_widget_message_photo_wrap').first().attr('style') || '';
        const imgMatch = styleAttr.match(/url\(['"]?([^'")]+)['"]?\)/i);

        const candidate = createCandidate({
          source: `Telegram/@${channel}`,
          udemyUrl,
          title: titleCandidate,
          image: imgMatch ? imgMatch[1] : '',
        });
        if (candidate && !seen.has(candidate.udemySlug)) {
          seen.add(candidate.udemySlug);
          results.push(candidate);
        }
      }
    } catch (err) {
      console.warn(`[SCRAPER] Telegram @${channel} gagal:`, err.message);
    }
  }

  return results;
}

/* =====================================================================
 * LAYER 3 & 4: ENRICHMENT UDEMY LIVE + TERJEMAHAN CACHE
 * ===================================================================== */

async function enrichCourseData(course, existingRow = null) {
  const merged = {
    slug: course.slug || createSlug(course.udemySlug || course.title),
    platform: 'udemy',
    type: /practice\s*test|exam\s*prep|mock\s*test|certification\s*test/i.test(course.title) ? 'practice' : 'course',
    title: course.title,
    description_en: course.description_en || 'Learn practical skills with this 100% free Udemy course.',
    description_id: '',
    category: course.category || 'IT & Software',
    instructor: course.instructor || 'Udemy Instructor',
    rating: parseRating(course.rating, 0),
    duration: parseDuration(course.duration, 3.0),
    language: normalizeLanguage(course.language || 'English'),
    level: normalizeLevel(course.level || 'All Levels'),
    students_num: String(course.students_num ?? '0'),
    highlights_en: Array.isArray(course.highlights_en) ? course.highlights_en : [],
    highlights_id: [],
    is_new: true,
    is_expired: false,
    slots_left: DEFAULT_COUPON_SLOTS,
    coupon_code: course.coupon_code || 'FREE100',
    image: sanitizeHttpsUrl(
      course.image,
      `https://placehold.co/640x360/1e2a1d/b8df9b?text=${encodeURIComponent(String(course.title || 'Free Course').slice(0, 22))}`
    ),
    url: sanitizeHttpsUrl(course.url, ''),
  };

  // Validasi harga, status kupon, & metadata langsung dari Udemy
  const live = await syncWithUdemyLive(course.udemySlug, merged.coupon_code);

  // Jangan simpan sebagai kursus gratis jika status kupon belum terverifikasi langsung di Udemy
  if (!live || typeof live.is_expired !== 'boolean') {
    console.warn(`[VALIDASI] Dilewati: status kupon belum dapat diverifikasi (${course.udemySlug}).`);
    return null;
  }

  if (live.title) merged.title = live.title;
  if (live.description_en) merged.description_en = live.description_en;
  if (live.instructor) merged.instructor = live.instructor;
  if (live.rating !== null && live.rating !== undefined) merged.rating = live.rating;
  if (live.students_num) merged.students_num = live.students_num;
  if (live.duration) merged.duration = live.duration;
  if (live.language) merged.language = live.language;
  if (live.level) merged.level = live.level;
  if (live.category) merged.category = live.category;
  if (live.image) merged.image = live.image;
  if (live.type) merged.type = live.type;
  if (Array.isArray(live.highlights_en) && live.highlights_en.length > 0) {
    merged.highlights_en = live.highlights_en;
  }
  if (typeof live.is_expired === 'boolean') {
    merged.is_expired = live.is_expired;
  }
  if (typeof live.slots_left === 'number') {
    merged.slots_left = live.slots_left;
  }

  // Gunakan cache terjemahan dari DB jika sudah pernah diterjemahkan
  const hasCachedTranslation =
    existingRow &&
    existingRow.description_en === merged.description_en &&
    existingRow.description_id &&
    existingRow.description_id.toLowerCase() !== merged.description_en.toLowerCase();

  const hasCustomHighlights = Array.isArray(merged.highlights_en) && merged.highlights_en.length > 0;

  if (!hasCustomHighlights) {
    merged.highlights_en = [
      'Full access to all course lessons with a 100% off Udemy coupon',
      'Lifetime access on your Udemy account after enrollment',
      'Practical skills to strengthen your career and portfolio',
    ];
    merged.highlights_id = [
      'Akses materi kursus penuh 100% gratis dengan kupon resmi Udemy',
      'Akses seumur hidup melalui akun Udemy setelah berhasil mendaftar',
      'Materi praktis untuk meningkatkan keahlian dan portofolio karier',
    ];
  }

  if (hasCachedTranslation) {
    merged.description_id = existingRow.description_id;
    if (hasCustomHighlights && Array.isArray(existingRow.highlights_id) && existingRow.highlights_id.length > 0) {
      merged.highlights_id = existingRow.highlights_id;
    }
  } else if (hasCustomHighlights) {
    const toTranslate = [merged.description_en, ...merged.highlights_en.slice(0, 3)];
    const translated = await translateBatchToIndonesian(toTranslate, merged.language);
    merged.description_id = translated[0] || merged.description_en;
    merged.highlights_id = translated.slice(1);
    await sleep(220);
  } else {
    merged.description_id = await translateToIndonesian(merged.description_en, merged.language);
    await sleep(220);
  }

  const fallbackImage = `https://placehold.co/640x360/1e2a1d/b8df9b?text=${encodeURIComponent(String(merged.title || 'Free Course').slice(0, 22))}`;
  merged.image = sanitizeHttpsUrl(merged.image, fallbackImage);
  const canonicalSlug = extractUdemySlug(merged.url) || course.udemySlug || merged.slug;
  merged.url = sanitizeHttpsUrl(buildCanonicalUdemyUrl(canonicalSlug, merged.coupon_code, merged.url), '');
  if (!merged.url) {
    console.warn(`[VALIDASI] Dilewati: URL kursus bukan https valid (${course.udemySlug}).`);
    return null;
  }

  merged.slots_left = Math.max(0, Math.round(Number(merged.slots_left) || 0));
  if (merged.slots_left <= 0) merged.is_expired = true;
  return merged;
}

/* =====================================================================
 * RE-VALIDASI BERKALA KURSUS AKTIF DI DATABASE
 * ===================================================================== */

async function revalidateActiveCourses(pool, maxCheck = 30) {
  let checked = 0;
  let expired = 0;
  let stillActive = 0;

  const res = await pool.query(
    `SELECT id, slug, url, coupon_code
     FROM courses
     WHERE platform = 'udemy' AND is_expired = FALSE
     ORDER BY last_verified_at ASC NULLS FIRST
     LIMIT $1`,
    [maxCheck]
  );

  for (const row of res.rows) {
    const slug = extractUdemySlug(row.url) || row.slug;
    try {
      const live = await syncWithUdemyLive(slug, row.coupon_code);
      checked++;

      if (live && live.is_expired === true) {
        await pool.query(
          `UPDATE courses
           SET is_expired = TRUE, slots_left = 0, last_verified_at = NOW()
           WHERE id = $1`,
          [row.id]
        );
        expired++;
      } else if (live && live.is_expired === false) {
        const slots = Number.isFinite(Number(live.slots_left)) && Number(live.slots_left) > 0
          ? Math.min(1000, Math.round(Number(live.slots_left)))
          : null;
        const canonicalUrl = buildCanonicalUdemyUrl(slug, row.coupon_code, row.url);
        await pool.query(
          `UPDATE courses
           SET slots_left = COALESCE($2, slots_left),
               url = COALESCE(NULLIF($3, ''), url),
               last_verified_at = NOW()
           WHERE id = $1`,
          [row.id, slots, canonicalUrl]
        );
        stillActive++;
      }
    } catch (err) {
      console.warn(`[REVALIDASI] Gagal cek ${slug}:`, err.message);
    }
    await sleep(300);
  }

  console.log(
    `[REVALIDASI] Selesai. Dicek: ${checked} (Masih aktif: ${stillActive}, Kedaluwarsa: ${expired})`
  );
  return { checked, active: stillActive, expired };
}

/* =====================================================================
 * FUNGSI UTAMA SCRAPER (Pipeline Discovery -> Dedupe -> Validate -> DB)
 * ===================================================================== */

let isScraperRunning = false;

async function runScraper(pool) {
  if (isScraperRunning) {
    console.log('[SCRAPER] Masih berjalan di proses sebelumnya, melewati jadwal ini.');
    return { skipped: true };
  }
  isScraperRunning = true;

  try {
    console.log('[SCRAPER] Memulai pipeline 6 sumber (CourseSoup, FreeCourseToday, UponCourse, DiscUdemy, Real.Discount, Telegram)...');

    // Re-validasi kupon aktif lama langsung ke Udemy agar status kedaluwarsa selalu akurat
    try {
      await revalidateActiveCourses(pool, 30);
    } catch (err) {
      console.warn('[REVALIDASI] Gagal menjalankan re-validasi kursus aktif:', err.message);
    }

    // Muat cache terjemahan dari DB
    const existingMap = new Map();
    try {
      const existingRes = await pool.query('SELECT slug, description_en, description_id, highlights_id FROM courses');
      for (const row of existingRes.rows) {
        existingMap.set(row.slug, row);
      }
    } catch (err) {
      console.warn('[SCRAPER] Gagal memuat cache terjemahan:', err.message);
    }

    // Layer 1 & 2: Discovery dari 6 sumber + deduplikasi berdasarkan Udemy slug
    const seenSlugs = new Set();
    const collected = [];

    const addUnique = (items, sourceLabel) => {
      let added = 0;
      for (const item of items) {
        const key = item.udemySlug || item.slug;
        if (!key || seenSlugs.has(key)) continue;
        seenSlugs.add(key);
        collected.push(item);
        added++;
      }
      console.log(`[SCRAPER] ${sourceLabel}: ditemukan ${items.length}, unik ditambahkan ${added}.`);
    };

    // Urutan prioritas: 3 sumber rekomendasi utama dulu, lalu sumber teruji & Telegram
    addUnique(await fetchFromCourseSoup(14), 'Sumber 1 (Course Soup)');
    addUnique(await fetchFromFreeCourseToday(14), 'Sumber 2 (FreeCourseToday)');
    addUnique(await fetchFromUponCourse(12), 'Sumber 3 (UponCourse)');
    addUnique(await fetchFromDiscUdemy(12), 'Sumber 4 (DiscUdemy)');
    addUnique(await fetchFromRealDiscountCDN(16), 'Sumber 5 (Real.Discount CDN)');
    addUnique(await fetchFromTelegramChannels(14), 'Sumber 6 (Telegram Channels)');

    // Layer 3 & 4: Validasi live ke Udemy + simpan ke PostgreSQL (maks 40 kursus unik per siklus)
    const batch = collected.slice(0, 40);
    let savedCount = 0;
    let activeCount = 0;
    let expiredCount = 0;
    const newCourses = [];

    for (const rawCourse of batch) {
      try {
        const slugKey = rawCourse.slug || createSlug(rawCourse.udemySlug || rawCourse.title);
        const c = await enrichCourseData(rawCourse, existingMap.get(slugKey) || null);

        // Kandidat yang tidak terverifikasi oleh Udemy tidak disimpan ke database
        if (!c) continue;

        const saveRes = await pool.query(
          `INSERT INTO courses (
            slug, type, title, description_id, description_en, category, instructor,
            rating, duration, language, level, students_num,
            highlights_id, highlights_en, is_new, is_expired, slots_left, coupon_code, image, url,
            platform, last_verified_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12,
            $13::jsonb, $14::jsonb, $15, $16, $17, $18, $19, $20,
            $21, NOW()
          )
          ON CONFLICT (slug) DO UPDATE SET
            type = EXCLUDED.type,
            title = EXCLUDED.title,
            description_id = EXCLUDED.description_id,
            description_en = EXCLUDED.description_en,
            category = EXCLUDED.category,
            instructor = EXCLUDED.instructor,
            rating = EXCLUDED.rating,
            duration = EXCLUDED.duration,
            language = EXCLUDED.language,
            level = EXCLUDED.level,
            students_num = EXCLUDED.students_num,
            highlights_id = EXCLUDED.highlights_id,
            highlights_en = EXCLUDED.highlights_en,
            image = EXCLUDED.image,
            url = EXCLUDED.url,
            platform = EXCLUDED.platform,
            last_verified_at = NOW(),
            coupon_code = EXCLUDED.coupon_code,
            is_expired = EXCLUDED.is_expired OR (
              CASE
                WHEN courses.coupon_code = EXCLUDED.coupon_code THEN LEAST(courses.slots_left, EXCLUDED.slots_left)
                ELSE EXCLUDED.slots_left
              END <= 0
            ),
            slots_left = CASE
              WHEN EXCLUDED.is_expired = TRUE THEN 0
              WHEN courses.coupon_code = EXCLUDED.coupon_code THEN LEAST(courses.slots_left, EXCLUDED.slots_left)
              ELSE EXCLUDED.slots_left
            END,
            shared_to_tg = CASE
              WHEN EXCLUDED.is_expired = FALSE
                AND (courses.is_expired = TRUE OR courses.coupon_code IS DISTINCT FROM EXCLUDED.coupon_code)
              THEN FALSE
              ELSE courses.shared_to_tg
            END,
            shared_to_tg_at = CASE
              WHEN EXCLUDED.is_expired = FALSE
                AND (courses.is_expired = TRUE OR courses.coupon_code IS DISTINCT FROM EXCLUDED.coupon_code)
              THEN NULL
              ELSE courses.shared_to_tg_at
            END,
            created_at = CASE
              WHEN EXCLUDED.is_expired = FALSE
                AND (courses.is_expired = TRUE OR courses.coupon_code IS DISTINCT FROM EXCLUDED.coupon_code)
              THEN NOW()
              ELSE courses.created_at
            END
          RETURNING id, shared_to_tg`,
          [
            c.slug,
            c.type,
            c.title,
            c.description_id,
            c.description_en,
            c.category,
            c.instructor,
            c.rating,
            c.duration,
            c.language,
            c.level,
            c.students_num,
            JSON.stringify(c.highlights_id),
            JSON.stringify(c.highlights_en),
            c.is_new,
            c.is_expired,
            c.slots_left,
            c.coupon_code,
            c.image,
            c.url,
            c.platform || 'udemy',
          ]
        );

        const savedRow = saveRes.rows?.[0];
        savedCount++;
        if (c.is_expired) {
          expiredCount++;
        } else {
          activeCount++;
          if (savedRow && !savedRow.shared_to_tg) {
            newCourses.push({ id: savedRow.id, title: c.title, platform: 'udemy' });
          }
        }
      } catch (err) {
        console.error(`[SCRAPER] Gagal memproses "${rawCourse.title}":`, err.message);
      }
    }

    // Hapus label "Baru" setelah 6 jam
    await pool.query(`
      UPDATE courses
      SET is_new = FALSE
      WHERE created_at < NOW() - INTERVAL '6 hours' AND is_new = TRUE
    `);

    // Tandai kursus Udemy berusia > 4 hari sebagai Kedaluwarsa (kursus Coursera tidak memakai kuota kupon)
    await pool.query(`
      UPDATE courses
      SET is_expired = TRUE, slots_left = 0
      WHERE platform = 'udemy'
        AND created_at < NOW() - INTERVAL '4 days' AND is_expired = FALSE
    `);

    // Hapus kursus kedaluwarsa yang sudah lebih dari 7 hari
    const delRes = await pool.query(`
      DELETE FROM courses
      WHERE platform = 'udemy'
        AND is_expired = TRUE
        AND created_at < NOW() - INTERVAL '7 days'
    `);
    if (delRes.rowCount > 0) {
      console.log(`[SCRAPER] Cleanup: ${delRes.rowCount} kursus kedaluwarsa lama dihapus.`);
    }

    // Sinkronkan kursus Udemy yang slotnya sudah habis agar selalu berstatus kedaluwarsa
    await pool.query(`
      UPDATE courses
      SET is_expired = TRUE
      WHERE platform = 'udemy'
        AND COALESCE(slots_left, 0) <= 0 AND is_expired = FALSE
    `);

    if (newCourses.length) {
      try {
        const recap = await sendTelegramRecap(newCourses, pool);
        console.log('[SCRAPER] Rekap Telegram:', recap);
      } catch (err) {
        console.error('[SCRAPER] Gagal mengirim rekap Telegram:', err.message);
      }
    }

    console.log(
      `[SCRAPER] Selesai. Diproses: ${savedCount} (Aktif Gratis: ${activeCount}, Kedaluwarsa: ${expiredCount})`
    );
    return { inserted: savedCount, active: activeCount, expired: expiredCount };
  } finally {
    isScraperRunning = false;
  }
}

module.exports = { runScraper, revalidateActiveCourses };