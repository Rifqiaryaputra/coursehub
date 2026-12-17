import type { Course, CourseRow } from './types';
import { courseFallbackImage, sanitizeHttpsUrl } from './url';

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    } catch {}
  }
  return [];
}

export function mapDbCourse(row: CourseRow, index: number): Course {
  const title = row.title || 'Untitled Course';
  const slotsLeft = Number(row.slots_left ?? 0);
  return {
    id: String(row.id),
    dbId: row.id,
    type: row.type || 'course',
    platform: row.platform || 'udemy',
    title,
    description: {
      id: row.description_id || row.description_en || '',
      en: row.description_en || row.description_id || '',
    },
    category: row.category || 'IT & Software',
    instructor: row.instructor || 'Udemy Instructor',
    rating: Number(row.rating ?? 0),
    duration: Number(row.duration ?? 3.0),
    language: row.language || 'English',
    level: row.level || 'All Levels',
    studentsNum: String(row.students_num ?? '0'),
    highlights: {
      id: toStringArray(row.highlights_id),
      en: toStringArray(row.highlights_en),
    },
    isNew: Boolean(row.is_new),
    isExpired: Boolean(row.is_expired) || slotsLeft <= 0,
    slotsLeft,
    couponCode: row.coupon_code || 'FREE100',
    postedAt: index + 1,
    image: sanitizeHttpsUrl(row.image, courseFallbackImage(title)),
    url: sanitizeHttpsUrl(row.url, 'https://www.udemy.com/'),
  };
}

export function sanitizeCourseRow(row: CourseRow): CourseRow {
  const title = row.title || 'Course';
  const slotsLeft = Number(row.slots_left ?? 0);
  return {
    ...row,
    is_expired: Boolean(row.is_expired) || slotsLeft <= 0,
    image: sanitizeHttpsUrl(row.image, courseFallbackImage(title)),
    url: sanitizeHttpsUrl(row.url, 'https://www.udemy.com/'),
  };
}
