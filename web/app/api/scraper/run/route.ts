import { NextResponse } from 'next/server';
import { safeEqualSecret } from '@/lib/secret';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const provided = request.headers.get('x-scraper-secret');
  const expected = process.env.SCRAPER_SECRET;

  if (!safeEqualSecret(provided, expected)) {
    return NextResponse.json(
      { error: 'Unauthorized: secret tidak cocok' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const workerUrl = (process.env.WORKER_URL || 'http://worker:4000').replace(/\/+$/, '');

  try {
    const upstream = await fetch(`${workerUrl}/run`, {
      method: 'POST',
      headers: {
        'x-scraper-secret': expected as string,
      },
      cache: 'no-store',
    });

    const text = await upstream.text();
    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { status: upstream.ok ? 'accepted' : 'error', detail: text.slice(0, 300) };
    }

    return NextResponse.json(payload as Record<string, unknown>, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[API] Gagal meneruskan trigger ke worker:', err);
    return NextResponse.json(
      { error: 'Worker tidak dapat dihubungi' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
