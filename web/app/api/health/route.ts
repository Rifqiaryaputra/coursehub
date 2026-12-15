import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await pool.query('SELECT 1');
    return NextResponse.json(
      { status: 'ok', database: 'connected' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[API] Health check failed:', err);
    return NextResponse.json(
      { status: 'error', message: err instanceof Error ? err.message : 'Database error' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
