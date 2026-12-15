import CourseCatalog from '@/components/CourseCatalog';
import { getCourses } from '@/lib/courses';
import { mapDbCourse } from '@/lib/mappers';
import type { Course } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let initialCourses: Course[] = [];

  try {
    const rows = await getCourses();
    initialCourses = rows.map((row, index) => mapDbCourse(row, index));
  } catch (err) {
    console.error('[PAGE] Gagal mengambil kursus awal dari PostgreSQL:', err);
  }

  return <CourseCatalog initialCourses={initialCourses} />;
}
