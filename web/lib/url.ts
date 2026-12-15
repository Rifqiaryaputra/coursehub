export const FALLBACK_COURSE_IMAGE =
  'https://placehold.co/640x360/1e2a1d/b8df9b?text=Free+Course';

/**
 * Hanya mengizinkan URL dengan protokol https: (menolak javascript:, data:, http:, dll).
 */
export function sanitizeHttpsUrl(value: unknown, fallback = ''): string {
  try {
    const parsed = new URL(String(value ?? '').trim());
    if (parsed.protocol !== 'https:') return fallback;
    return parsed.toString();
  } catch {
    return fallback;
  }
}

export function isHttpsUrl(value: unknown): boolean {
  try {
    return new URL(String(value ?? '').trim()).protocol === 'https:';
  } catch {
    return false;
  }
}

export function courseFallbackImage(title: string): string {
  return `https://placehold.co/640x360/1e2a1d/b8df9b?text=${encodeURIComponent(
    String(title || 'Free Course').slice(0, 22)
  )}`;
}
