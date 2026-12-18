import { ensureCoursesSchema, pool } from './db';
import { sanitizeCourseRow } from './mappers';
import type { CourseRow } from './types';

export async function getCourses(): Promise<CourseRow[]> {
  await ensureCoursesSchema();
  const result = await pool.query<CourseRow>(
    `SELECT * FROM courses
     WHERE (platform = 'udemy' AND (is_expired = FALSE OR created_at >= NOW() - INTERVAL '4 days'))
        OR (platform = 'coursera' AND COALESCE(is_expired, FALSE) = FALSE)
     ORDER BY created_at DESC
     LIMIT 500`
  );
  return result.rows.map(sanitizeCourseRow);
}

export async function getCourseById(id: number): Promise<CourseRow | null> {
  await ensureCoursesSchema();
  const result = await pool.query<CourseRow>('SELECT * FROM courses WHERE id = $1 LIMIT 1', [id]);
  const row = result.rows[0];
  return row ? sanitizeCourseRow(row) : null;
}
