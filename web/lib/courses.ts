import { pool } from './db';
import { sanitizeCourseRow } from './mappers';
import type { CourseRow } from './types';

export async function getCourses(): Promise<CourseRow[]> {
  const result = await pool.query<CourseRow>(
    `SELECT * FROM courses
     ORDER BY is_expired ASC, created_at DESC
     LIMIT 200`
  );
  return result.rows.map(sanitizeCourseRow);
}
