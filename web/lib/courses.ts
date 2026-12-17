import { pool } from './db';
import { sanitizeCourseRow } from './mappers';
import type { CourseRow } from './types';

export async function getCourses(): Promise<CourseRow[]> {
  const result = await pool.query<CourseRow>(
    `SELECT * FROM courses
     WHERE is_expired = FALSE
        OR created_at >= NOW() - INTERVAL '4 days'
     ORDER BY created_at DESC
     LIMIT 500`
  );
  return result.rows.map(sanitizeCourseRow);
}
