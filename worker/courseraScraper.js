/**
 * CourseHub Coursera Discovery & Import Module
 * --------------------------------------------
 * Modul terpisah dari scraper Udemy (`worker/scraper.js`).
 *
 * Prinsip:
 *  - Menghormati robots.txt setiap host sebelum request apa pun.
 *  - Tidak melakukan bypass CAPTCHA, login, rate limit, atau anti-bot.
 *  - Jika sumber penemuan pihak ketiga (Class Central / Coursya) diblokir atau
 *    tidak memberi data yang dapat diverifikasi, gunakan fallback impor JSON
 *    lokal: `worker/data/coursera_import.json`.
 *  - Klasifikasi akses ketat:
 *      full_free    : seluruh materi gratis tanpa batas waktu & tanpa kartu kredit
 *      limited_free : video dapat diaudit gratis tanpa kartu kredit; sertifikat opsional/berbayar
 *    Paket /specializations/, /professional-certificates/, free trial, dan
 *    Coursera Plus OTOMATIS ditolak. Status tidak pasti tidak pernah masuk full_free.
 */

const fs = require('fs');
const path = require('path');
const { sendTelegramRecap } = require('./telegramDigest');

const USER_AGENT = 'CourseHubCourseraBot/1.0 (respectful crawler; respects robots.txt)';
const REQUEST_TIMEOUT_MS = 12000;
const HOST_MIN_INTERVAL_MS = 1500;
const MAX_RETRY = 2;
// Batas item discovery diproses per siklus (cukup untuk 30-50 kursus valid baru).
const MAX_DISCOVERY_ITEMS = 50;
const MAX_SOURCE_DETAIL_FETCH = 6;
const COURSYA_WP_BASE = 'https://coursya.com/wp-json/wp/v2';
const COURSERA_CATALOG_URL = 'https://www.coursera.org/courses?query=free';

const DISCOVERY_SOURCES = [
  {
    name: 'Class Central',
    origin: 'https://www.classcentral.com',
    path: '/provider/coursera',
  },
];

const CACHE_FILE = path.join(__dirname, 'data', 'coursera_import.json');

/* =====================================================================
 * UTILITAS
 * ===================================================================== */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value = '', maxLen = 400) {
  const cleaned = String(value || '')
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

function sanitizeHttpsUrl(value, fallback = null) {
  try {
    const parsed = new URL(String(value || '').trim());
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {}
  return fallback;
}

function placeholderImage(title) {
  return `https://placehold.co/640x360/1e2a1d/b8df9b?text=${encodeURIComponent(
    String(title || 'Coursera Course').slice(0, 22)
  )}`;
}

function isPlaceholderImage(value) {
  const raw = String(value || '').trim();
  if (!raw) return true;
  const safe = sanitizeHttpsUrl(raw, null);
  if (!safe) return true;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    return host === 'placehold.co' || host.endsWith('.placehold.co');
  } catch {
    return true;
  }
}

function normalizeCategory(rawCategory = '') {
  const cat = String(rawCategory || '').toLowerCase();
  if (
    cat.includes('business') ||
    cat.includes('marketing') ||
    cat.includes('management') ||
    cat.includes('entrepreneur') ||
    cat.includes('leadership') ||
    cat.includes('sales') ||
    cat.includes('seo') ||
    cat.includes('language') ||
    cat.includes('personal development')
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
    cat.includes('statistics')
  ) {
    return 'Finance & Accounting';
  }
  if (
    cat.includes('health') ||
    cat.includes('psychology') ||
    cat.includes('fitness') ||
    cat.includes('lifestyle') ||
    cat.includes('wellness') ||
    cat.includes('nutrition')
  ) {
    return 'Health & Fitness';
  }
  if (
    cat.includes('office') ||
    cat.includes('excel') ||
    cat.includes('productivity') ||
    cat.includes('powerpoint') ||
    cat.includes('word')
  ) {
    return 'Office Productivity';
  }
  if (
    cat.includes('design') ||
    cat.includes('photo') ||
    cat.includes('video') ||
    cat.includes('arts') ||
    cat.includes('music') ||
    cat.includes('graphic') ||
    cat.includes('ui/ux')
  ) {
    return 'Design';
  }
  return 'IT & Software';
}

function normalizeLevel(rawLevel = '') {
  const lv = String(rawLevel || '').toLowerCase();
  if (lv.includes('beginner') || lv.includes('pemula')) return 'Beginner';
  if (lv.includes('intermediate') || lv.includes('menengah')) return 'Intermediate';
  if (lv.includes('advanced') || lv.includes('expert') || lv.includes('mahir')) return 'Expert';
  return 'All Levels';
}

function normalizeRating(value) {
  const num = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num) || num <= 0 || num > 5) return null;
  return Math.min(5, Math.max(0, num));
}

function normalizeDuration(value) {
  if (value === null || value === undefined || value === '') return null;

  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.min(999, Math.max(0.5, value)).toFixed(1);
  }

  const str = String(value).trim();
  if (!str) return null;

  // ISO-8601 duration, misal PT4H30M
  const iso = str.match(/^P(?:(\d+(?:\.\d+)?)W)?(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?)?$/i);
  if (iso) {
    const weeks = parseFloat(iso[1] || '0');
    const days = parseFloat(iso[2] || '0');
    const hours = parseFloat(iso[3] || '0');
    const minutes = parseFloat(iso[4] || '0');
    const total = weeks * 7 * 24 + days * 24 + hours + minutes / 60;
    if (total > 0) return Math.min(999, Math.max(0.5, total)).toFixed(1);
  }

  // "4 months at 3 hours a week" -> 4 * 4.33 * 3 ≈ 52 hours
  const monthsAt = str.match(/(\d+(?:\.\d+)?)\s*months?\s*at\s*(\d+(?:\.\d+)?)\s*hours?/i);
  if (monthsAt) {
    const total = parseFloat(monthsAt[1]) * 4.33 * parseFloat(monthsAt[2]);
    if (total > 0) return Math.min(999, Math.max(0.5, total)).toFixed(1);
  }

  // "4 weeks at 3 hours a week" -> 12 hours
  const weeksAt = str.match(/(\d+(?:\.\d+)?)\s*weeks?\s*at\s*(\d+(?:\.\d+)?)\s*hours?/i);
  if (weeksAt) {
    const total = parseFloat(weeksAt[1]) * parseFloat(weeksAt[2]);
    if (total > 0) return Math.min(999, Math.max(0.5, total)).toFixed(1);
  }

  // "Approx. 12 hours", "4 hours", "8 hours (Coursera estimate)"
  const hourMatch = str.match(/(\d+(?:\.\d+)?)\s*hours?/i);
  if (hourMatch) {
    return Math.min(999, Math.max(0.5, parseFloat(hourMatch[1]))).toFixed(1);
  }

  const minMatch = str.match(/(\d+(?:\.\d+)?)\s*min/i);
  if (minMatch) {
    return Math.min(999, Math.max(0.5, parseFloat(minMatch[1]) / 60)).toFixed(1);
  }

  // "4 months" (tanpa jam per minggu) -> estimasi 4.33 minggu/bulan * 2 jam
  const monthsOnly = str.match(/(\d+(?:\.\d+)?)\s*months?/i);
  if (monthsOnly) {
    const total = parseFloat(monthsOnly[1]) * 4.33 * 2;
    if (total > 0) return Math.min(999, Math.max(0.5, total)).toFixed(1);
  }

  const plain = parseFloat(str);
  if (Number.isFinite(plain) && plain > 0) {
    return Math.min(999, Math.max(0.5, plain)).toFixed(1);
  }
  return null;
}

function normalizeLanguage(rawLang = '') {
  const l = String(rawLang || '').trim().toLowerCase();
  if (!l || l.startsWith('en')) return 'English';
  if (l.startsWith('id') || l.includes('indones')) return 'Indonesian';
  if (l.startsWith('es') || l.includes('span')) return 'Spanish';
  if (l.startsWith('fr') || l.includes('french') || l.includes('fran')) return 'French';
  if (l.startsWith('de') || l.includes('german')) return 'German';
  if (l.startsWith('ar') || l.includes('arab')) return 'Arabic';
  if (l.startsWith('pt') || l.includes('portug')) return 'Portuguese';
  if (l.startsWith('tr') || l.includes('turk')) return 'Turkish';
  if (l.startsWith('hi') || l.includes('hindi')) return 'Hindi';
  if (l.startsWith('ru') || l.includes('russ')) return 'Russian';
  if (l.startsWith('ja') || l.includes('japan')) return 'Japanese';
  if (l.startsWith('it') || l.includes('ital')) return 'Italian';
  return cleanText(rawLang, 30) || 'English';
}

function extractCourseraSlug(rawUrl = '') {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (!/(^|\.)coursera\.org$/i.test(parsed.hostname)) return '';
    const match = parsed.pathname.match(/^\/learn\/([a-z0-9-]+)/i);
    return match ? match[1].toLowerCase() : '';
  } catch {
    const match = String(rawUrl || '').match(/coursera\.org\/learn\/([a-z0-9-]+)/i);
    return match ? match[1].toLowerCase() : '';
  }
}

function canonicalCourseraUrl(rawUrl = '') {
  const slug = extractCourseraSlug(rawUrl);
  return slug ? `https://www.coursera.org/learn/${slug}` : '';
}

/* =====================================================================
 * ROBOTS.TXT + FETCHER YANG MENGHORMATI BATASAN
 * ===================================================================== */

const robotsCache = new Map();
const hostLastRequest = new Map();
const blockedHosts = new Map();

class BlockedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BlockedError';
  }
}

function parseRobotsTxt(text) {
  const groups = [];
  let current = null;
  let readingAgents = false;

  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();

    if (field === 'user-agent') {
      if (!current || !readingAgents) {
        current = { agents: [], rules: [], crawlDelay: null };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      readingAgents = true;
      continue;
    }

    readingAgents = false;
    if (!current) continue;
    if (field === 'disallow' || field === 'allow') {
      if (!value) continue;
      current.rules.push({ type: field, path: value });
    } else if (field === 'crawl-delay') {
      const sec = parseFloat(value);
      if (Number.isFinite(sec) && sec >= 0) current.crawlDelay = sec;
    }
  }

  // Pilih grup untuk User-agent kita; fallback ke '*'
  const uaLower = USER_AGENT.toLowerCase();
  const productToken = uaLower.split('/')[0];
  let matched = groups.filter((g) =>
    g.agents.some((agent) => agent !== '*' && (uaLower.includes(agent) || productToken.includes(agent)))
  );
  if (!matched.length) {
    matched = groups.filter((g) => g.agents.includes('*'));
  }

  const rules = matched.flatMap((g) => g.rules);
  const delays = matched.map((g) => g.crawlDelay).filter((v) => typeof v === 'number');
  return {
    rules,
    crawlDelayMs: delays.length ? Math.max(...delays) * 1000 : HOST_MIN_INTERVAL_MS,
  };
}

function ruleToRegex(pattern) {
  let out = '';
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === '*') out += '.*';
    else if (ch === '$') out += '$';
    else out += ch.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + out);
}

function isPathAllowedByRules(pathnameWithQuery, rules) {
  let best = null;
  for (const rule of rules) {
    const target = rule.type === 'allow' ? rule.path : rule.path;
    const regex = ruleToRegex(target);
    if (regex.test(pathnameWithQuery)) {
      const len = target.length;
      if (!best || len > best.len || (len === best.len && rule.type === 'allow')) {
        best = { len, type: rule.type };
      }
    }
  }
  if (!best) return true;
  return best.type === 'allow';
}

async function getRobotsPolicy(origin) {
  if (robotsCache.has(origin)) return robotsCache.get(origin);
  const robotsUrl = `${origin}/robots.txt`;
  let policy;
  try {
    const res = await fetch(robotsUrl, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/plain,*/*;q=0.5' },
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (res.status === 404 || res.status === 410) {
      policy = { rules: [], crawlDelayMs: HOST_MIN_INTERVAL_MS, status: res.status, allowAll: true };
    } else if (res.ok) {
      const text = await res.text();
      const parsed = parseRobotsTxt(text);
      policy = { ...parsed, status: res.status, allowAll: false };
    } else {
      // Konservatif: jika robots.txt gagal diakses, jangan scraping otomatis.
      policy = { rules: [{ type: 'disallow', path: '/' }], crawlDelayMs: HOST_MIN_INTERVAL_MS, status: res.status, allowAll: false };
    }
  } catch (err) {
    policy = { rules: [{ type: 'disallow', path: '/' }], crawlDelayMs: HOST_MIN_INTERVAL_MS, status: 0, error: err.message, allowAll: false };
  }
  robotsCache.set(origin, policy);
  return policy;
}

async function assertRobotsAllowed(rawUrl) {
  const parsed = new URL(rawUrl);
  const policy = await getRobotsPolicy(parsed.origin);
  if (policy.allowAll) return policy;
  const pathAndQuery = `${parsed.pathname}${parsed.search || ''}`;
  if (!isPathAllowedByRules(pathAndQuery, policy.rules)) {
    throw new BlockedError(`ROBOTS: ${parsed.origin}${pathAndQuery} tidak diizinkan oleh robots.txt`);
  }
  return policy;
}

async function waitForHost(host, minIntervalMs = HOST_MIN_INTERVAL_MS) {
  const prev = hostLastRequest.get(host) || 0;
  const wait = Math.max(0, minIntervalMs - (Date.now() - prev));
  if (wait > 0) await sleep(wait);
  hostLastRequest.set(host, Date.now());
}

function looksLikeBlockPage(status, body) {
  if (status === 401 || status === 403 || status === 429) return true;
  const sample = String(body || '').slice(0, 5000).toLowerCase();
  return (
    sample.includes('captcha') ||
    sample.includes('cf-challenge') ||
    sample.includes('just a moment') ||
    sample.includes('attention required') ||
    sample.includes('access denied')
  );
}

async function safeFetchText(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Protokol tidak didukung: ${parsed.protocol}`);
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host) ||
    host.startsWith('[')
  ) {
    throw new Error(`Host tidak aman: ${host}`);
  }
  if (blockedHosts.has(host)) {
    throw new BlockedError(`Host ${host} diblokir: ${blockedHosts.get(host)}`);
  }

  const policy = await assertRobotsAllowed(rawUrl);
  const minInterval = Math.max(HOST_MIN_INTERVAL_MS, Number(policy.crawlDelayMs) || HOST_MIN_INTERVAL_MS);

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRY; attempt++) {
    await waitForHost(host, minInterval);
    try {
      const res = await fetch(rawUrl, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.8,*/*;q=0.5',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (res.status === 401 || res.status === 403 || res.status === 429) {
        try {
          await res.body?.cancel();
        } catch {}
        const reason = `HTTP ${res.status} (rate limit/akses ditolak)`;
        blockedHosts.set(host, reason);
        throw new BlockedError(`BLOCKED: ${reason}`);
      }

      if (!res.ok) {
        const retryable = [408, 425, 500, 502, 503, 504].includes(res.status);
        if (retryable && attempt < MAX_RETRY) {
          await sleep(Math.min(1000 * 2 ** attempt, 5000));
          continue;
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const body = await res.text();
      if (looksLikeBlockPage(res.status, body)) {
        const reason = 'Halaman anti-bot/CAPTCHA terdeteksi';
        blockedHosts.set(host, reason);
        throw new BlockedError(`BLOCKED: ${reason}`);
      }
      return body;
    } catch (err) {
      if (err instanceof BlockedError) throw err;
      lastError = err;
      if (attempt < MAX_RETRY) {
        await sleep(Math.min(1000 * 2 ** attempt, 5000));
      }
    }
  }
  throw lastError || new Error('Request gagal');
}

/* =====================================================================
 * KLASIFIKASI AKSES (WAJIB KETAT)
 * ===================================================================== */

const BLOCKED_PATH_RE = /\/(professional-certificates|professional-certificate|specializations|specialization)\//i;
const BLOCKED_SIGNAL_RE =
  /\b(free trial|start free trial|try for free|try it free|7[- ]day free trial|7[- ]hari|uji coba gratis|coursera plus|requires? (a )?credit card|credit card required|kartu kredit|subscription required|langganan)\b/i;

/**
 * @returns {{ok: boolean, accessType?: 'full_free'|'limited_free', reason: string}}
 */
function classifyAccess(item = {}) {
  const rawUrl = String(item.url || item.canonical_url || '').trim();
  if (!rawUrl) return { ok: false, reason: 'URL Coursera kosong' };

  let pathname = '';
  try {
    pathname = new URL(rawUrl).pathname;
  } catch {
    pathname = rawUrl;
  }

  if (BLOCKED_PATH_RE.test(pathname) || BLOCKED_PATH_RE.test(rawUrl)) {
    return { ok: false, reason: 'Paket specialization/professional certificate otomatis ditolak' };
  }

  if (item.requires_credit_card === true || item.credit_card_required === true) {
    return { ok: false, reason: 'Membutuhkan kartu kredit (uji coba berbayar/langganan)' };
  }
  if (item.free_trial === true || item.is_free_trial === true || item.coursera_plus === true) {
    return { ok: false, reason: 'Uji coba gratis/langganan Coursera Plus otomatis ditolak' };
  }

  const textual = [
    item.title,
    item.description_en,
    item.description_id,
    item.access_note,
    item.notes,
    item.pricing_note,
    item.page_text_signal,
  ]
    .filter(Boolean)
    .join(' ');

  if (BLOCKED_SIGNAL_RE.test(String(textual))) {
    return { ok: false, reason: 'Terdeteksi sinyal uji coba gratis / Coursera Plus / kartu kredit' };
  }

  const declared = String(item.access_type || item.accessType || '').trim().toLowerCase();
  if (!declared) {
    return { ok: false, reason: 'Status akses tidak dapat dipastikan (tidak masuk full_free)' };
  }
  if (declared === 'free_trial') {
    return { ok: false, reason: 'free_trial tidak diizinkan diimpor' };
  }
  if (declared !== 'full_free' && declared !== 'limited_free') {
    return { ok: false, reason: `access_type tidak dikenal: ${declared}` };
  }

  if (declared === 'full_free') {
    const confirmed = item.full_free_confirmed === true || item.access_evidence === 'full_free_verified';
    if (!confirmed && item.source_kind !== 'manual_json') {
      return { ok: false, reason: 'full_free belum terverifikasi penuh' };
    }
    return { ok: true, accessType: 'full_free', reason: 'Gratis penuh terverifikasi' };
  }

  return { ok: true, accessType: 'limited_free', reason: 'Gratis terbatas (audit gratis, sertifikat opsional)' };
}

/* =====================================================================
 * PARSING HALAMAN SUMBER & HALAMAN RESMI COURSERA
 * ===================================================================== */

function extractCourseraLearnLinks(html, baseUrl = '') {
  const found = new Map();
  const text = String(html || '').replace(/\\\//g, '/').replace(/&amp;/gi, '&');
  const directRe = /https?:\/\/(?:www\.)?coursera\.org\/learn\/[a-z0-9-]+/gi;
  for (const match of text.match(directRe) || []) {
    const canonical = canonicalCourseraUrl(match);
    if (canonical && !found.has(canonical)) {
      found.set(canonical, { url: canonical });
    }
  }
  return [...found.values()];
}

function extractLinkCandidates(html, sourceOrigin) {
  const links = new Map();
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(String(html || '')))) {
    const hrefRaw = match[1];
    const label = cleanText(match[2], 160);
    let abs;
    try {
      abs = new URL(hrefRaw, sourceOrigin).toString();
    } catch {
      continue;
    }
    const canonical = canonicalCourseraUrl(abs);
    if (canonical) {
      if (!links.has(canonical)) {
        links.set(canonical, { url: canonical, title: label, source_url: sourceOrigin });
      }
      continue;
    }
    try {
      const u = new URL(abs);
      if (u.origin === sourceOrigin && /^\/course\/[a-z0-9-]+/i.test(u.pathname)) {
        if (!links.has(abs)) links.set(abs, { url: abs, title: label, isSourceDetail: true });
      }
    } catch {}
  }
  return [...links.values()];
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return '';
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return '';
      }
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function decodeJsonLdEntities(text) {
  return String(text || '')
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaContent(html, property) {
  const source = String(html || '');
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(`<meta[^>]*property=["']${escaped}["'][^>]*content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*property=["']${escaped}["']`, 'i'),
  ];
  for (const pattern of patterns) {
    const match = source.match(pattern);
    if (match && match[1]) return decodeHtmlEntities(match[1]).trim();
  }
  return '';
}

function findCourseJsonLd(html) {
  const scriptRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const candidates = [];
  let match;
  while ((match = scriptRe.exec(String(html || '')))) {
    const raw = decodeJsonLdEntities(match[1].trim());
    try {
      const parsed = JSON.parse(raw);
      const collect = (node) => {
        if (!node) return;
        if (Array.isArray(node)) return node.forEach(collect);
        if (typeof node !== 'object') return;
        if (Array.isArray(node['@graph'])) node['@graph'].forEach(collect);
        const type = Array.isArray(node['@type']) ? node['@type'].join(' ') : String(node['@type'] || '');
        if (/course/i.test(type)) candidates.push(node);
        if (node.mainEntity) collect(node.mainEntity);
      };
      collect(parsed);
    } catch {}
  }
  return candidates.find((c) => c && (c.name || c.headline)) || null;
}

function pickJsonLdImage(image) {
  if (!image) return '';
  if (typeof image === 'string') return image;
  if (Array.isArray(image)) {
    for (const entry of image) {
      const picked = pickJsonLdImage(entry);
      if (picked) return picked;
    }
    return '';
  }
  if (typeof image === 'object') {
    return image.url || image.contentUrl || image['@id'] || '';
  }
  return '';
}

function parseCourseraPage(html, url) {
  const ld = findCourseJsonLd(html) || {};
  const titleTag = (String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const ogTitle = extractMetaContent(html, 'og:title');
  const ogDesc = extractMetaContent(html, 'og:description');
  const ogImage = extractMetaContent(html, 'og:image');

  const providerObj = ld.provider;
  const provider = decodeHtmlEntities(
    (providerObj && typeof providerObj === 'object' && (providerObj.name || providerObj['@name'])) ||
      (typeof providerObj === 'string' ? providerObj : '') ||
      ''
  );

  const instructors = [];
  const addInstructor = (value) => {
    if (!value) return;
    if (Array.isArray(value)) return value.forEach(addInstructor);
    if (typeof value === 'object') {
      const name = value.name || value['@name'];
      if (name) instructors.push(cleanText(name, 100));
    } else if (typeof value === 'string') {
      instructors.push(cleanText(value, 100));
    }
  };
  addInstructor(ld.instructor);

  const rating =
    normalizeRating(ld.aggregateRating?.ratingValue) ??
    normalizeRating((String(html || '').match(/(\d\.\d)\s*(?:out of 5|stars?)/i) || [])[1]);

  const offers = Array.isArray(ld.offers) ? ld.offers[0] : ld.offers;
  const offerCategory = String(
    (offers && typeof offers === 'object' ? offers.category || offers.name || '' : offers) || ''
  )
    .trim()
    .toLowerCase();

  const aboutText =
    typeof ld.about === 'string'
      ? ld.about
      : Array.isArray(ld.about)
        ? ld.about.map((a) => (typeof a === 'string' ? a : a?.name || '')).join(' ')
        : ld.about?.name || '';
  const categorySignals = [
    aboutText,
    Array.isArray(ld.keywords) ? ld.keywords.join(' ') : ld.keywords,
    Array.isArray(ld.teaches) ? ld.teaches.join(' ') : ld.teaches,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();

  const title = cleanText(decodeHtmlEntities(ld.name || ogTitle || titleTag.replace(/\s*\|.*$/, '')), 180);
  const descriptionEn = cleanText(decodeHtmlEntities(ld.description || ogDesc), 500);

  const blockedSignal = BLOCKED_SIGNAL_RE.test(`${title} ${descriptionEn}`);
  let accessType;
  if (BLOCKED_PATH_RE.test(url || '') || blockedSignal) {
    accessType = undefined;
  } else if (offerCategory === 'free') {
    // JSON-LD Coursera: offers.category "Free" = materi dapat diakses gratis
    // (audit). Tetap diklasifikasikan limited_free; tidak pernah otomatis full_free.
    accessType = 'limited_free';
  } else {
    // Subscription / Partially Free / Paid / kosong -> jangan dianggap gratis.
    accessType = undefined;
  }

  // Utamakan og:image (thumbnail kartu Coursera), lalu image JSON-LD.
  const image =
    sanitizeHttpsUrl(ogImage, null) ||
    sanitizeHttpsUrl(pickJsonLdImage(ld.image), null) ||
    sanitizeHttpsUrl(ld.thumbnailUrl, null);

  return {
    title,
    provider: cleanText(provider, 150),
    instructor: instructors.join(', '),
    description_en: descriptionEn,
    image,
    category: categorySignals ? normalizeCategory(categorySignals) : '',
    level: ld.educationLevel ? normalizeLevel(ld.educationLevel) : '',
    duration: normalizeDuration(ld.timeRequired || ''),
    rating,
    language: normalizeLanguage(ld.inLanguage || 'English'),
    offer_category: offerCategory,
    access_type: accessType,
    page_text_signal: blockedSignal ? 'free trial/coursera plus/credit card' : '',
  };
}

async function fetchOfficialThumbnail(url) {
  try {
    const html = await safeFetchText(url);
    const ogImage = extractMetaContent(html, 'og:image');
    return sanitizeHttpsUrl(ogImage, null);
  } catch (err) {
    if (!/BLOCKED|diblokir|ROBOTS/i.test(String(err.message || ''))) {
      console.log(`[COURSERA] Thumbnail resmi gagal diambil untuk ${url}: ${err.message}`);
    }
    return null;
  }
}

/* =====================================================================
 * PENERJEMAHAN RINGKAS + CACHE DARI DATABASE
 * ===================================================================== */

async function translateToIndonesian(text) {
  const input = String(text || '').trim();
  if (!input) return '';
  if (/^[\x00-\x7F]*$/.test(input) && !/[a-zA-Z]{3}/.test(input)) return input;

  for (const client of ['gtx', 'dict-chrome-ex']) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=${client}&sl=en&tl=id&dt=t&q=${encodeURIComponent(input.slice(0, 1500))}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = await res.json();
        const translated = Array.isArray(data?.[0])
          ? data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('').trim()
          : '';
        if (translated && translated.toLowerCase() !== input.toLowerCase()) return translated;
      }
    } catch {}
  }

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input.slice(0, 450))}&langpair=en|id`;
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = await res.json();
      const translated = String(data?.responseData?.translatedText || '').trim();
      if (translated && !/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) return translated;
    }
  } catch {}

  return input;
}

/* =====================================================================
 * PENGAMBILAN DATA (DISCOVERY + FALLBACK JSON)
 * ===================================================================== */

function decodeMaybeEncodedUrl(raw) {
  let value = decodeHtmlEntities(String(raw || '').trim()).replace(/\\\//g, '/');
  if (/^https?%3A/i.test(value) || /coursera\.org%2F/i.test(value)) {
    try {
      value = decodeURIComponent(value);
    } catch {}
  }
  return value.replace(/\\\//g, '/');
}

function extractCoursyaCourseraLinks(html) {
  const text = decodeHtmlEntities(String(html || '').replace(/\\\//g, '/'));
  const found = new Map();
  const add = (raw) => {
    const decoded = decodeMaybeEncodedUrl(raw);
    const canonical = canonicalCourseraUrl(decoded);
    if (!canonical || BLOCKED_PATH_RE.test(decoded)) return;
    if (!found.has(canonical)) found.set(canonical, { url: canonical });
  };

  for (const m of text.matchAll(/https?:\/\/(?:www\.)?coursera\.org\/learn\/[a-z0-9-]+/gi)) add(m[0]);
  for (const m of text.matchAll(/https?%3A%2F%2F(?:www\.)?coursera\.org%2Flearn%2F[a-z0-9-]+/gi)) add(m[0]);
  for (const m of text.matchAll(/[?&](?:u|url)=([^&"'\s<>]+)/gi)) add(m[1]);
  return [...found.values()];
}

function extractCoursyaCreatedBy(contentHtml) {
  const match = String(contentHtml || '').match(
    /<th[^>]*>\s*Created by\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i
  );
  return match ? cleanText(decodeHtmlEntities(match[1]), 150) : '';
}

function parseCoursyaWfCourse(post) {
  if (!post || typeof post !== 'object') return null;
  const meta = post.meta || {};
  const sourceUrl = String(meta._wf_source || '');
  const canonical = canonicalCourseraUrl(sourceUrl);
  if (!canonical) return null;
  const content = post.content?.rendered || '';
  const excerpt = post.excerpt?.rendered || '';
  const title = cleanText(decodeHtmlEntities(post.title?.rendered || ''), 180);
  const createdBy = extractCoursyaCreatedBy(content);
  const providerRaw = cleanText(meta._wf_provider || '', 150);
  const provider = createdBy || (providerRaw && providerRaw.toLowerCase() !== 'coursera' ? providerRaw : '');
  const subjectTokens = (Array.isArray(post.class_list) ? post.class_list : [])
    .filter((token) => /^wf_course_subject-/i.test(String(token || '')))
    .map((token) => String(token).replace(/^wf_course_subject-/i, '').replace(/-/g, ' '))
    .join(' ')
    .trim();

  return {
    url: canonical,
    title,
    description_en: cleanText(decodeHtmlEntities(excerpt), 300),
    provider,
    category: subjectTokens ? normalizeCategory(subjectTokens) : '',
    level: meta._wf_level || '',
    language: meta._wf_language || '',
    duration: meta._wf_duration || '',
    certificate_info_en: cleanText(meta._wf_certificate || '', 300) || null,
    source_url: sanitizeHttpsUrl(post.link || '', null),
    coursya_verified: meta._wf_verified || null,
    source_kind: 'discovery',
    source_name: 'Coursya WP REST API',
  };
}

async function discoverCoursyaSitemap(logger) {
  const report = {
    name: 'Coursya Sitemap',
    url: 'https://coursya.com/sitemap_index.xml',
    robots: 'unknown',
    status: 'failed',
    found: 0,
    error: null,
  };
  try {
    const indexUrls = [
      'https://coursya.com/sitemap_index.xml',
      'https://coursya.com/wp-sitemap.xml',
    ];
    let indexXml = '';
    let usedUrl = '';
    for (const url of indexUrls) {
      try {
        const policy = await assertRobotsAllowed(url);
        if (report.robots === 'unknown') {
          report.robots = policy.allowAll ? 'allow (no robots rules)' : 'allowed';
        }
        const xml = await safeFetchText(url);
        if (xml && /<sitemapindex/i.test(xml)) {
          indexXml = xml;
          usedUrl = url;
          break;
        }
      } catch {}
    }
    if (!indexXml) {
      report.error = 'Sitemap index tidak tersedia (404/tidak valid)';
      return { candidates: [], report };
    }
    report.url = usedUrl;

    const locs = [...indexXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) =>
      decodeHtmlEntities(m[1])
    );
    const sitemaps = locs
      .filter((u) => /wp-sitemap-posts-(wf_course|post)-|post-sitemap/i.test(u))
      .slice(0, 2);
    const detailUrls = [];
    for (const sm of sitemaps) {
      try {
        await assertRobotsAllowed(sm);
        const xml = await safeFetchText(sm);
        const pageLocs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
          .map((m) => decodeHtmlEntities(m[1]))
          .filter((u) => /\/(courses|articles)\//.test(u))
          .slice(0, Math.ceil(MAX_SOURCE_DETAIL_FETCH / Math.max(1, sitemaps.length)));
        detailUrls.push(...pageLocs);
      } catch (err) {
        logger(`[COURSERA] Sitemap ${sm} dilewati: ${err.message}`);
      }
    }

    const candidates = [];
    const seen = new Set();
    for (const detailUrl of detailUrls.slice(0, MAX_SOURCE_DETAIL_FETCH)) {
      try {
        await assertRobotsAllowed(detailUrl);
        const html = await safeFetchText(detailUrl);
        for (const link of extractCoursyaCourseraLinks(html)) {
          if (seen.has(link.url)) continue;
          seen.add(link.url);
          candidates.push({
            ...link,
            source_url: detailUrl,
            source_kind: 'discovery',
            source_name: 'Coursya Sitemap',
          });
        }
      } catch (err) {
        logger(`[COURSERA] Sitemap detail dilewati: ${err.message}`);
      }
    }
    report.found = candidates.length;
    report.status = candidates.length > 0 ? 'ok' : 'no_links';
    return { candidates, report };
  } catch (err) {
    report.status = err instanceof BlockedError ? 'blocked' : 'error';
    report.error = err.message;
    return { candidates: [], report };
  }
}

async function discoverCoursyaWp(logger) {
  const candidates = [];
  const reports = [];
  const startUrl = `${COURSYA_WP_BASE}/wf_course?per_page=50&search=coursera`;
  const report = {
    name: 'Coursya WP REST API',
    url: startUrl,
    robots: 'unknown',
    status: 'failed',
    found: 0,
    error: null,
  };

  let apiReachable = false;
  try {
    const policy = await assertRobotsAllowed(startUrl);
    report.robots = policy.allowAll ? 'allow (no robots rules)' : 'allowed';
  } catch (err) {
    report.status = err instanceof BlockedError ? 'blocked' : 'error';
    report.error = err.message;
    logger(`[COURSERA] Sumber Coursya WP REST API: ${err.message}`);
    reports.push(report);
    return { candidates, reports };
  }

  // 1. Custom post type `wf_course` berisi metadata terstruktur kursus Coursya.
  for (let page = 1; page <= 2; page++) {
    if (candidates.length >= MAX_DISCOVERY_ITEMS) break;
    const pageUrl =
      page === 1
        ? startUrl
        : `${COURSYA_WP_BASE}/wf_course?per_page=50&page=${page}&search=coursera`;
    try {
      if (page > 1) await assertRobotsAllowed(pageUrl);
      const raw = await safeFetchText(pageUrl);
      const list = JSON.parse(raw);
      if (!Array.isArray(list) || !list.length) break;
      apiReachable = true;
      for (const post of list) {
        const item = parseCoursyaWfCourse(post);
        if (item) {
          candidates.push(item);
          report.found++;
        }
      }
      if (list.length < 50) break;
    } catch (err) {
      if (page === 1) {
        report.error = err.message;
        logger(`[COURSERA] Coursya wf_course gagal: ${err.message}`);
      } else {
        logger(`[COURSERA] Coursya wf_course halaman ${page} dilewati: ${err.message}`);
      }
      break;
    }
  }

  // 2. WordPress posts REST API: ekstrak link coursera.org/learn dari konten/excerpt.
  try {
    const postsUrl = `${COURSYA_WP_BASE}/posts?per_page=50&search=coursera`;
    await assertRobotsAllowed(postsUrl);
    const raw = await safeFetchText(postsUrl);
    const list = JSON.parse(raw);
    if (Array.isArray(list)) {
      apiReachable = true;
      for (const post of list) {
        if (candidates.length >= MAX_DISCOVERY_ITEMS) break;
        const html = `${post.content?.rendered || ''}\n${post.excerpt?.rendered || ''}`;
        const links = extractCoursyaCourseraLinks(html);
        if (!links.length) continue;
        const title = cleanText(decodeHtmlEntities(post.title?.rendered || ''), 180);
        const description = cleanText(decodeHtmlEntities(post.excerpt?.rendered || ''), 300);
        for (const link of links) {
          if (candidates.length >= MAX_DISCOVERY_ITEMS) break;
          candidates.push({
            url: link.url,
            title,
            description_en: description,
            source_url: sanitizeHttpsUrl(post.link || '', null),
            source_kind: 'discovery',
            source_name: 'Coursya WP REST API (posts)',
          });
          report.found++;
        }
      }
    }
  } catch (err) {
    logger(`[COURSERA] Coursya WP posts dilewati: ${err.message}`);
    if (!report.error) report.error = err.message;
  }

  report.status = apiReachable
    ? report.found > 0
      ? 'ok'
      : 'no_links'
    : report.error && /BLOCKED/i.test(report.error)
      ? 'blocked'
      : 'error';
  reports.push(report);

  // 3. Fallback sitemap WordPress jika REST API tidak memberi cukup link.
  if (candidates.length < 10) {
    const sitemap = await discoverCoursyaSitemap(logger);
    reports.push(sitemap.report);
    candidates.push(...sitemap.candidates);
  }

  return { candidates, reports };
}

function extractApolloState(html) {
  const source = String(html || '');
  const marker = 'window.__APOLLO_STATE__';
  const markerIdx = source.indexOf(marker);
  if (markerIdx < 0) return null;
  const eqIdx = source.indexOf('=', markerIdx);
  if (eqIdx < 0) return null;
  const start = source.indexOf('{', eqIdx);
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function extractCourseraCatalogItems(html) {
  const items = new Map();

  const apollo = extractApolloState(html);
  if (apollo) {
    for (const value of Object.values(apollo)) {
      if (!value || typeof value !== 'object') continue;
      if (value.__typename !== 'Search_ProductHit') continue;
      if (typeof value.url !== 'string' || !/^\/learn\//i.test(value.url)) continue;
      const canonical = canonicalCourseraUrl(`https://www.coursera.org${value.url}`);
      if (!canonical || items.has(canonical)) continue;
      const partners = Array.isArray(value.partners) ? value.partners.filter(Boolean) : [];
      items.set(canonical, {
        url: canonical,
        title: cleanText(value.name || '', 180),
        image: sanitizeHttpsUrl(value.imageUrl, null),
        provider: partners[0] ? cleanText(partners[0], 150) : '',
        rating: normalizeRating(value.avgProductRating),
        level: normalizeLevel(value.productDifficultyLevel || ''),
        category: normalizeCategory(
          Array.isArray(value.skills) ? value.skills.slice(0, 8).join(' ') : ''
        ),
        catalog_is_course_free: value.isCourseFree === true,
        catalog_is_coursera_plus: value.isPartOfCourseraPlus === true,
      });
    }
  }

  // Fallback JSON-LD ItemList jika state Apollo tidak tersedia.
  if (!items.size) {
    const scriptRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = scriptRe.exec(String(html || '')))) {
      try {
        const parsed = JSON.parse(decodeJsonLdEntities(match[1].trim()));
        const nodes = Array.isArray(parsed) ? parsed : [parsed];
        for (const node of nodes) {
          if (!node || !Array.isArray(node.itemListElement)) continue;
          for (const entry of node.itemListElement) {
            const course = entry && entry.item ? entry.item : entry;
            if (!course || typeof course !== 'object') continue;
            const canonical = canonicalCourseraUrl(String(course.url || ''));
            if (!canonical || items.has(canonical)) continue;
            items.set(canonical, {
              url: canonical,
              title: cleanText(course.name || '', 180),
              image: null,
              provider: cleanText(course.provider?.name || '', 150),
              rating: normalizeRating(course.aggregateRating?.ratingValue),
            });
          }
        }
      } catch {}
    }
  }

  return [...items.values()];
}

async function discoverCourseraCatalog(logger) {
  const report = {
    name: 'Coursera Public Catalog',
    url: COURSERA_CATALOG_URL,
    robots: 'unknown',
    status: 'failed',
    found: 0,
    error: null,
  };
  const candidates = [];
  try {
    const policy = await assertRobotsAllowed(COURSERA_CATALOG_URL);
    report.robots = policy.allowAll ? 'allow (no robots rules)' : 'allowed';
    const html = await safeFetchText(COURSERA_CATALOG_URL);
    const items = extractCourseraCatalogItems(html);
    for (const item of items.slice(0, MAX_DISCOVERY_ITEMS)) {
      candidates.push({
        ...item,
        source_url: COURSERA_CATALOG_URL,
        source_kind: 'discovery',
        source_name: 'Coursera Public Catalog',
      });
    }
    report.found = candidates.length;
    report.status = candidates.length > 0 ? 'ok' : 'no_links';
  } catch (err) {
    report.error = err.message;
    report.status = err instanceof BlockedError ? 'blocked' : 'error';
    logger(`[COURSERA] Sumber Coursera Public Catalog: ${err.message}`);
  }
  return { candidates, report };
}

async function discoverFromSources(logger) {
  const sourceReports = [];
  const candidateMap = new Map();

  const addCandidates = (list) => {
    for (const item of list || []) {
      if (candidateMap.size >= MAX_DISCOVERY_ITEMS) break;
      const canonical = canonicalCourseraUrl(item?.url);
      if (!canonical) continue;
      if (BLOCKED_PATH_RE.test(String(item.url || '')) || BLOCKED_PATH_RE.test(canonical)) continue;
      if (!candidateMap.has(canonical)) {
        candidateMap.set(canonical, { ...item, url: canonical });
      }
    }
  };

  // 1. Coursera public catalog HTML (/courses?query=free) via Apollo/JSON-LD state.
  const catalog = await discoverCourseraCatalog(logger);
  addCandidates(catalog.candidates);
  sourceReports.push(catalog.report);

  // 2. Coursya WordPress REST API (wf_course + posts) & sitemap fallback.
  const coursyaWp = await discoverCoursyaWp(logger);
  addCandidates(coursyaWp.candidates);
  sourceReports.push(...coursyaWp.reports);

  // 3. Sumber HTML generik (Class Central) tetap dihormati robots-nya.
  for (const source of DISCOVERY_SOURCES) {
    const startUrl = `${source.origin}${source.path}`;
    const report = {
      name: source.name,
      url: startUrl,
      robots: 'unknown',
      status: 'failed',
      found: 0,
      error: null,
    };
    try {
      const policy = await assertRobotsAllowed(startUrl);
      report.robots = policy.allowAll ? 'allow (no robots rules)' : 'allowed';
      const html = await safeFetchText(startUrl);
      const links = extractLinkCandidates(html, source.origin);

      const directLinks = links.filter((l) => !l.isSourceDetail);
      const detailLinks = links
        .filter((l) => l.isSourceDetail)
        .slice(0, MAX_SOURCE_DETAIL_FETCH);

      for (const detail of detailLinks) {
        if (directLinks.length >= MAX_DISCOVERY_ITEMS) break;
        try {
          await assertRobotsAllowed(detail.url);
          const detailHtml = await safeFetchText(detail.url);
          for (const found of extractCourseraLearnLinks(detailHtml, detail.url)) {
            if (directLinks.length >= MAX_DISCOVERY_ITEMS) break;
            directLinks.push({
              url: found.url,
              title: detail.title || '',
              source_url: detail.url,
            });
          }
        } catch (err) {
          logger(`[COURSERA] ${source.name} detail dilewati: ${err.message}`);
        }
      }

      addCandidates(
        directLinks.map((item) => ({
          ...item,
          source_name: source.name,
          source_kind: 'discovery',
        }))
      );
      report.found = directLinks.length;
      report.status = directLinks.length > 0 ? 'ok' : 'no_links';
    } catch (err) {
      report.status = err instanceof BlockedError ? 'blocked' : 'error';
      report.error = err.message;
      logger(`[COURSERA] Sumber ${source.name}: ${err.message}`);
    }
    sourceReports.push(report);
  }

  return { candidates: [...candidateMap.values()], sourceReports };
}

function loadImportJson(logger) {
  try {
    if (!fs.existsSync(CACHE_FILE)) {
      logger(`[COURSERA] File impor fallback tidak ditemukan: ${CACHE_FILE}`);
      return [];
    }
    const raw = fs.readFileSync(CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.courses)
        ? parsed.courses
        : [];
    return items
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        ...item,
        source_kind: 'manual_json',
        source_name: item.source_name || 'Local JSON Import',
      }));
  } catch (err) {
    logger(`[COURSERA] Gagal membaca ${CACHE_FILE}: ${err.message}`);
    return [];
  }
}

/* =====================================================================
 * NORMALISASI & SIMPAN KE DATABASE
 * ===================================================================== */

function buildNormalizedRecord(item, official = null) {
  const merged = { ...item };
  if (official) {
    for (const [key, value] of Object.entries(official)) {
      if (value !== undefined && value !== null && value !== '') {
        merged[key] = value;
      }
    }
  }

  let durationCandidate = merged.duration;
  if ((durationCandidate === undefined || durationCandidate === null || durationCandidate === '') && item.duration_hours !== undefined && item.duration_hours !== null) {
    durationCandidate = item.duration_hours;
  }
  if (!durationCandidate && item.duration !== undefined && item.duration !== null) {
    durationCandidate = item.duration;
  }

  const canonicalUrl = canonicalCourseraUrl(merged.url || item.url);
  if (!canonicalUrl) return null;
  const slugBase = extractCourseraSlug(canonicalUrl);
  if (!slugBase) return null;

  const title = cleanText(merged.title || '', 180);
  if (!title) return null;

  const descriptionEn = cleanText(merged.description_en || '', 600);
  const provider = merged.provider ? cleanText(merged.provider, 150) : null;
  const instructor = merged.instructor ? cleanText(merged.instructor, 150) : '';
  const rating = merged.rating === undefined || merged.rating === null || merged.rating === ''
    ? null
    : normalizeRating(merged.rating);

  return {
    slug: `coursera-${slugBase}`,
    type: /practice|quiz|assessment/i.test(title) ? 'practice' : 'course',
    title,
    description_en: descriptionEn,
    description_id: merged.description_id ? cleanText(merged.description_id, 600) : '',
    category: normalizeCategory(merged.category || title),
    instructor,
    provider,
    rating,
    duration: normalizeDuration(durationCandidate),
    language: normalizeLanguage(merged.language || 'English'),
    level: normalizeLevel(merged.level || 'All Levels'),
    students_num: merged.students_num ? cleanText(merged.students_num, 20) : null,
    highlights_en: Array.isArray(merged.highlights_en) ? merged.highlights_en.map((x) => cleanText(x, 200)).filter(Boolean).slice(0, 5) : [],
    highlights_id: Array.isArray(merged.highlights_id) ? merged.highlights_id.map((x) => cleanText(x, 200)).filter(Boolean).slice(0, 5) : [],
    image: sanitizeHttpsUrl(merged.image, placeholderImage(title)),
    url: canonicalUrl,
    platform: 'coursera',
    access_type: merged.access_type,
    source_url: sanitizeHttpsUrl(merged.source_url || item.source_url || null, null),
    certificate_info_id: merged.certificate_info_id ? cleanText(merged.certificate_info_id, 400) : null,
    certificate_info_en: merged.certificate_info_en ? cleanText(merged.certificate_info_en, 400) : null,
    raw_access_check: merged,
  };
}

async function upsertCourseraCourse(pool, record) {
  const res = await pool.query(
    `INSERT INTO courses (
       slug, type, title, description_id, description_en, category, instructor,
       rating, duration, language, level, students_num,
       highlights_id, highlights_en, is_new, is_expired, slots_left, coupon_code, image, url,
       platform, access_type, provider, source_url, certificate_info_id, certificate_info_en,
       last_verified_at
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7,
       $8, $9, $10, $11, $12,
       $13::jsonb, $14::jsonb, TRUE, FALSE, 100, NULL, $15, $16,
       'coursera', $17, $18, $19, $20, $21,
       NOW()
     )
     ON CONFLICT (slug) DO UPDATE SET
       type = COALESCE(NULLIF(EXCLUDED.type, ''), courses.type),
       title = COALESCE(NULLIF(EXCLUDED.title, ''), courses.title),
       description_en = CASE WHEN EXCLUDED.description_en <> '' THEN EXCLUDED.description_en ELSE courses.description_en END,
       description_id = CASE WHEN EXCLUDED.description_id <> '' THEN EXCLUDED.description_id ELSE courses.description_id END,
       category = COALESCE(NULLIF(EXCLUDED.category, ''), courses.category),
       instructor = COALESCE(NULLIF(EXCLUDED.instructor, ''), courses.instructor),
       provider = COALESCE(EXCLUDED.provider, courses.provider),
       source_url = COALESCE(EXCLUDED.source_url, courses.source_url),
       certificate_info_id = COALESCE(EXCLUDED.certificate_info_id, courses.certificate_info_id),
       certificate_info_en = COALESCE(EXCLUDED.certificate_info_en, courses.certificate_info_en),
       rating = COALESCE(EXCLUDED.rating, courses.rating),
       duration = COALESCE(EXCLUDED.duration, courses.duration),
       language = COALESCE(NULLIF(EXCLUDED.language, ''), courses.language),
       level = CASE
         WHEN EXCLUDED.level IS NULL OR EXCLUDED.level = '' THEN courses.level
         WHEN EXCLUDED.level = 'All Levels' AND courses.level IS NOT NULL AND courses.level <> ''
           THEN courses.level
         ELSE EXCLUDED.level
       END,
       students_num = COALESCE(EXCLUDED.students_num, courses.students_num),
       highlights_id = CASE WHEN jsonb_array_length(EXCLUDED.highlights_id) > 0 THEN EXCLUDED.highlights_id ELSE courses.highlights_id END,
       highlights_en = CASE WHEN jsonb_array_length(EXCLUDED.highlights_en) > 0 THEN EXCLUDED.highlights_en ELSE courses.highlights_en END,
       image = CASE
         WHEN EXCLUDED.image IS NOT NULL AND EXCLUDED.image <> '' AND EXCLUDED.image NOT ILIKE '%placehold.co%'
           THEN EXCLUDED.image
         WHEN courses.image IS NOT NULL AND courses.image <> '' AND courses.image NOT ILIKE '%placehold.co%'
           THEN courses.image
         ELSE COALESCE(NULLIF(EXCLUDED.image, ''), courses.image)
       END,
       url = EXCLUDED.url,
       platform = 'coursera',
       access_type = COALESCE(NULLIF(EXCLUDED.access_type, ''), courses.access_type),
       coupon_code = NULL,
       slots_left = GREATEST(COALESCE(courses.slots_left, 0), 1),
       last_verified_at = NOW()
     RETURNING id, (xmax = 0) AS inserted`,
    [
      record.slug,
      record.type,
      record.title,
      record.description_id,
      record.description_en,
      record.category,
      record.instructor,
      record.rating,
      record.duration,
      record.language,
      record.level,
      record.students_num,
      JSON.stringify(record.highlights_id),
      JSON.stringify(record.highlights_en),
      record.image,
      record.url,
      record.access_type,
      record.provider,
      record.source_url,
      record.certificate_info_id,
      record.certificate_info_en,
    ]
  );
  const row = res.rows?.[0];
  return { id: row?.id, inserted: Boolean(row?.inserted) };
}

/* =====================================================================
 * ENTRY POINT
 * ===================================================================== */

let isCourseraRunning = false;

async function runCourseraScraper(pool) {
  if (isCourseraRunning) {
    console.log('[COURSERA] Masih berjalan, melewati jadwal ini.');
    return { skipped: true };
  }
  isCourseraRunning = true;

  const stats = {
    found: 0,
    processed: 0,
    inserted: 0,
    updated: 0,
    duplicates: 0,
    rejected: 0,
    errors: 0,
    sourceReports: [],
  };

  const log = (msg) => console.log(msg);

  try {
    // 1. Cek robots.txt & coba penemuan otomatis (tanpa bypass anti-bot/rate limit)
    const { candidates, sourceReports } = await discoverFromSources(log);
    stats.sourceReports = sourceReports;

    // 2. Muat fallback JSON lokal (aman & terstruktur)
    const importItems = loadImportJson(log);
    if (!importItems.length) {
      log('[COURSERA] Fallback JSON kosong/tidak tersedia.');
    }

    const combined = [...candidates, ...importItems];
    stats.found = combined.length;

    if (!combined.length) {
      log('[COURSERA] Tidak ada kandidat kursus dari sumber otomatis maupun JSON lokal.');
      log('[COURSERA] Ringkasan: ditemukan=0 diproses=0 baru=0 diperbarui=0 duplikat=0 ditolak=0 error=0');
      return stats;
    }

    let existingRows = [];
    try {
      const res = await pool.query(
        `SELECT slug, description_en, description_id, image, rating
         FROM courses
         WHERE platform = 'coursera'`
      );
      existingRows = res.rows || [];
    } catch (err) {
      log(`[COURSERA] Gagal memuat cache terjemahan: ${err.message}`);
    }
    const translationCache = new Map(existingRows.map((r) => [r.slug, r]));
    const existingImageCache = new Map(existingRows.map((r) => [r.slug, r.image || '']));
    const existingRatingCache = new Map(
      existingRows.map((r) => [
        r.slug,
        r.rating === null || r.rating === undefined || r.rating === '' ? null : Number(r.rating),
      ])
    );

    const seenSlugs = new Set();
    const newCourses = [];

    for (const item of combined) {
      const canonical = canonicalCourseraUrl(item.url);
      const slugBase = extractCourseraSlug(canonical);
      const slug = slugBase ? `coursera-${slugBase}` : '';
      if (!canonical || !slug) {
        stats.rejected++;
        log(`[COURSERA] Ditolak (URL /learn/ tidak valid): ${item.url || item.title || '(tanpa judul)'}`);
        continue;
      }
      if (seenSlugs.has(slug)) {
        stats.duplicates++;
        continue;
      }
      seenSlugs.add(slug);
      stats.processed++;

      try {
        // Klasifikasi awal untuk impor JSON lokal (data terstruktur sudah lengkap).
        // Kandidat hasil discovery baru diklasifikasi setelah metadata halaman resmi diambil.
        if (item.source_kind !== 'discovery') {
          const preCheck = classifyAccess({ ...item, url: canonical });
          if (!preCheck.ok) {
            stats.rejected++;
            log(`[COURSERA] Ditolak "${item.title || slug}": ${preCheck.reason}`);
            continue;
          }
        }

        // Metadata resmi Coursera (tetap cek robots.txt).
        // - Discovery: wajib fetch halaman resmi untuk verifikasi akses + metadata asli.
        // - Impor JSON: fetch jika gambar masih placeholder atau rating DB masih NULL,
        //   supaya data lama otomatis diperbarui dengan gambar/rating asli.
        let official = null;
        let officialPageFetched = false;
        const cachedImageForSlug = existingImageCache.get(slug);
        const cachedRatingForSlug = existingRatingCache.get(slug);
        const itemRatingNumber = item.rating === null || item.rating === undefined || item.rating === ''
          ? null
          : Number(item.rating);
        const hasExistingRow = existingImageCache.has(slug);
        const needsImageFetch =
          isPlaceholderImage(item.image) &&
          (!hasExistingRow || isPlaceholderImage(cachedImageForSlug));
        const needsRatingFetch =
          (itemRatingNumber == null || !Number.isFinite(itemRatingNumber) || itemRatingNumber <= 0) &&
          cachedRatingForSlug == null;
        const needsManualEnrichment =
          item.source_kind !== 'discovery' && (needsImageFetch || needsRatingFetch);

        if (item.source_kind === 'discovery' || needsManualEnrichment) {
          try {
            const html = await safeFetchText(canonical);
            officialPageFetched = true;
            const parsed = parseCourseraPage(html, canonical);

            if (item.source_kind === 'discovery') {
              if (parsed.page_text_signal) {
                parsed.access_type = undefined;
              }
              const accessFromPage = {
                ...item,
                ...parsed,
                url: canonical,
                access_type: parsed.access_type,
              };
              const pageCheck = classifyAccess(accessFromPage);
              if (!pageCheck.ok) {
                stats.rejected++;
                const offerInfo = parsed.offer_category || 'unknown';
                log(
                  `[COURSERA] Gagal verifikasi "${parsed.title || item.title || slug}" ` +
                    `(offers=${offerInfo}): ${pageCheck.reason}`
                );
                continue;
              }
              parsed.access_type = pageCheck.accessType;
              official = parsed;
            } else {
              // Impor JSON: tolak jika halaman resmi jelas Subscription/Paid/Partially Free.
              if (parsed.offer_category && parsed.offer_category !== 'free') {
                stats.rejected++;
                log(
                  `[COURSERA] Ditolak "${item.title || slug}": offers=${parsed.offer_category} ` +
                    `(bukan akses gratis)`
                );
                continue;
              }
              // Pertahankan access_type manual yang sudah tervalidasi; metadata lain diperbarui.
              if (parsed.offer_category === 'free') {
                parsed.access_type = item.access_type || 'limited_free';
              } else {
                parsed.access_type = item.access_type || 'limited_free';
              }
              official = parsed;
            }
          } catch (err) {
            const message = String(err.message || '');
            if (item.source_kind === 'discovery') {
              stats.errors++;
              log(`[COURSERA] Gagal fetch halaman ${canonical}: ${message}`);
              continue;
            }
            if (/HTTP 404|HTTP 410/.test(message)) {
              stats.rejected++;
              log(`[COURSERA] Ditolak "${item.title || slug}": halaman resmi tidak ditemukan (${message})`);
              continue;
            }
            log(`[COURSERA] Enrichment metadata resmi gagal untuk ${slug}: ${message}`);
          }
        }

        const record = buildNormalizedRecord(item, official);
        if (!record) {
          stats.rejected++;
          log(`[COURSERA] Ditolak (metadata tidak lengkap): ${slug}`);
          continue;
        }
        if (!record.access_type) record.access_type = item.access_type || 'limited_free';

        // Thumbnail asli dari meta[property="og:image"] jika image kosong/placeholder.
        // Cache gambar valid dari DB dipakai lebih dulu agar tidak fetch berulang.
        if (isPlaceholderImage(record.image)) {
          const cachedImage = existingImageCache.get(record.slug);
          let resolvedImage =
            cachedImage && !isPlaceholderImage(cachedImage)
              ? sanitizeHttpsUrl(cachedImage, null)
              : null;
          if (!resolvedImage && !officialPageFetched) {
            resolvedImage = await fetchOfficialThumbnail(canonical);
          }
          record.image = resolvedImage || placeholderImage(record.title);
        }
        existingImageCache.set(record.slug, record.image);
        if (record.rating != null) existingRatingCache.set(record.slug, Number(record.rating));

        // Terjemahan ID via cache
        const cached = translationCache.get(record.slug);
        if (cached && record.description_en && cached.description_en === record.description_en && cached.description_id) {
          record.description_id = cached.description_id;
        } else if (record.description_en) {
          if (!record.description_id) {
            record.description_id = await translateToIndonesian(record.description_en);
            await sleep(200);
          }
        } else if (cached?.description_id) {
          record.description_id = cached.description_id;
        }

        if (record.certificate_info_en && !record.certificate_info_id) {
          record.certificate_info_id = await translateToIndonesian(record.certificate_info_en);
          await sleep(200);
        }

        const upsertResult = await upsertCourseraCourse(pool, record);
        const inserted = upsertResult.inserted;
        if (inserted) {
          stats.inserted++;
          if (upsertResult.id !== undefined && upsertResult.id !== null) {
            newCourses.push({ id: upsertResult.id, title: record.title, platform: 'coursera' });
          }
        } else stats.updated++;

        translationCache.set(record.slug, {
          slug: record.slug,
          description_en: record.description_en,
          description_id: record.description_id,
        });

        log(`[COURSERA] ${inserted ? 'Baru' : 'Diperbarui'}: ${record.title} (${record.access_type})`);
      } catch (err) {
        stats.errors++;
        log(`[COURSERA] Error memproses "${item.title || slug}": ${err.message}`);
      }
    }

    if (newCourses.length) {
      try {
        const recap = await sendTelegramRecap(newCourses, pool);
        log(`[COURSERA] Rekap Telegram: ${JSON.stringify(recap)}`);
      } catch (err) {
        log(`[COURSERA] Gagal mengirim rekap Telegram: ${err.message}`);
      }
    }

    log(
      `[COURSERA] Ringkasan: ditemukan=${stats.found} diproses=${stats.processed} baru=${stats.inserted} ` +
        `diperbarui=${stats.updated} duplikat=${stats.duplicates} ditolak/gagal-verifikasi=${stats.rejected} error=${stats.errors}`
    );
    return stats;
  } finally {
    isCourseraRunning = false;
  }
}

module.exports = {
  runCourseraScraper,
  classifyAccess,
  parseRobotsTxt,
  isPathAllowedByRules,
  canonicalCourseraUrl,
  extractCourseraSlug,
  normalizeCategory,
  normalizeLevel,
  normalizeDuration,
  parseCourseraPage,
  extractCourseraCatalogItems,
  extractCoursyaCourseraLinks,
  parseCoursyaWfCourse,
};
