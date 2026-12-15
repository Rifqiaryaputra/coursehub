import { NextResponse } from 'next/server';
import { getCourses } from '@/lib/courses';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await getCourses();
    return NextResponse.json(rows, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[API] Error fetching courses:', err);
    return NextResponse.json(
      { error: 'Gagal mengambil data kursus' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
