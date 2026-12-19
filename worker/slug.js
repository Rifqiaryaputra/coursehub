const MAX_SLUG_LENGTH = 64;

function truncateSlug(value, maxLength) {
  if (value.length <= maxLength) return value;
  const cut = value.slice(0, maxLength);
  const lastDash = cut.lastIndexOf('-');
  const preferred = lastDash >= 20 ? cut.slice(0, lastDash) : cut;
  return preferred.replace(/-+$/g, '');
}

function buildCourseSlug(title, id) {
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

module.exports = { buildCourseSlug };
