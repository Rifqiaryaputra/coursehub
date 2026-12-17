import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`claim:${ip}`);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak percobaan klaim. Coba lagi sebentar lagi.' },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(rate.retryAfterSeconds),
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: 'ID kursus tidak valid' }, { status: 400 });
  }

  try {
    const result = await pool.query(
      `UPDATE courses
       SET slots_left = GREATEST(slots_left - 1, 0),
           is_expired = CASE WHEN slots_left - 1 <= 0 THEN TRUE ELSE is_expired END
       WHERE id = $1 AND platform = 'udemy' AND is_expired = FALSE
       RETURNING id, slots_left, is_expired`,
      [courseId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Kursus Udemy tidak ditemukan atau sudah kedaluwarsa' },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0], {
      headers: {
        'Cache-Control': 'no-store',
        'X-RateLimit-Limit': '10',
        'X-RateLimit-Remaining': String(rate.remaining),
      },
    });
  } catch (err) {
    console.error('[API] Error claiming slot:', err);
    return NextResponse.json({ error: 'Gagal memperbarui slot' }, { status: 500 });
  }
}
