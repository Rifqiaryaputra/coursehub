const MAX_SLUG_LENGTH = 64;

function truncateSlug(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const cut = value.slice(0, maxLength);
  const lastDash = cut.lastIndexOf('-');
  const preferred = lastDash >= 20 ? cut.slice(0, lastDash) : cut;
  return preferred.replace(/-+$/g, '');
}

export function buildCourseSlug(title: string, id: number | string): string {
  const slugBase = String(title ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const base = truncateSlug(slugBase, MAX_SLUG_LENGTH) || 'course';
  const rawId = String(id ?? '').trim();
  return `${base}-${rawId}`;
}

export function extractCourseIdFromSlug(param: string): number | null {
  const raw = String(param ?? '').trim();
  if (!raw) return null;

  const lastSegment = raw.includes('-') ? raw.slice(raw.lastIndexOf('-') + 1) : raw;
  if (!/^\d+$/.test(lastSegment)) return null;

  const id = Number(lastSegment);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
