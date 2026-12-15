import { createHash, timingSafeEqual } from 'crypto';

/**
 * Perbandingan secret constant-time (aman untuk panjang berbeda).
 */
export function safeEqualSecret(provided: unknown, expected: unknown): boolean {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !provided || !expected) {
    return false;
  }
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}
