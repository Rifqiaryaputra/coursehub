import { ensureCoursesSchema, pool } from './db';
import { sanitizeCourseRow } from './mappers';
import type { CourseRow } from './types';

export async function getCourses(): Promise<CourseRow[]> {
  await ensureCoursesSchema();
  const result = await pool.query<CourseRow>(
    `SELECT * FROM (
       (SELECT * FROM courses
        WHERE platform = 'udemy'
          AND (is_expired = FALSE OR created_at >= NOW() - INTERVAL '4 days')
        ORDER BY created_at DESC
        LIMIT 500)
       UNION ALL
       (SELECT * FROM courses
        WHERE platform = 'coursera'
          AND COALESCE(is_expired, FALSE) = FALSE
          AND COALESCE(access_type, 'full_free') IN ('full_free', 'limited_free')
        ORDER BY created_at DESC
        LIMIT 200)
     ) AS combined
     ORDER BY created_at DESC`
  );
  return result.rows.map(sanitizeCourseRow);
}

export async function getCourseById(id: number): Promise<CourseRow | null> {
  await ensureCoursesSchema();
  const result = await pool.query<CourseRow>('SELECT * FROM courses WHERE id = $1 LIMIT 1', [id]);
  const row = result.rows[0];
  return row ? sanitizeCourseRow(row) : null;
}

export async function getRelatedCourses(
  category: string,
  excludeId: number,
  limit = 3
): Promise<CourseRow[]> {
  await ensureCoursesSchema();
  const result = await pool.query<CourseRow>(
    `SELECT * FROM courses
      WHERE COALESCE(category, 'IT & Software') = $1
        AND id <> $2
        AND (
          (platform = 'coursera' AND COALESCE(is_expired, FALSE) = FALSE
            AND COALESCE(access_type, 'full_free') IN ('full_free', 'limited_free'))
          OR (platform = 'udemy' AND COALESCE(is_expired, FALSE) = FALSE AND COALESCE(slots_left, 1) > 0)
        )
      ORDER BY created_at DESC
      LIMIT $3`,
    [category, excludeId, limit]
  );
  return result.rows.map(sanitizeCourseRow);
}

export async function getActiveCoursesForSitemap(): Promise<
  Array<{ id: number; title: string | null; updated_at: string | null }>
> {
  await ensureCoursesSchema();
  const result = await pool.query<{ id: number; title: string | null; updated_at: string | null }>(
    `SELECT id, title, COALESCE(last_verified_at, created_at) AS updated_at
       FROM courses
      WHERE (platform = 'coursera' AND COALESCE(is_expired, FALSE) = FALSE
             AND COALESCE(access_type, 'full_free') IN ('full_free', 'limited_free'))
         OR (platform = 'udemy' AND COALESCE(is_expired, FALSE) = FALSE AND COALESCE(slots_left, 1) > 0)
      ORDER BY created_at DESC
      LIMIT 5000`
  );
  return result.rows;
}
