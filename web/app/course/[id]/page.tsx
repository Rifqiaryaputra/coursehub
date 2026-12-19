import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import CourseDetail from '@/components/CourseDetail';
import { getCourseById, getRelatedCourses } from '@/lib/courses';
import { mapDbCourse } from '@/lib/mappers';
import { buildCourseSlug, extractCourseIdFromSlug } from '@/lib/slug';
import type { Course, CourseRow } from '@/lib/types';
import { sanitizeHttpsUrl } from '@/lib/url';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://coursehub.web.id';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-coursehub.jpg`;

type PageProps = {
  params: Promise<{ id: string }>;
};

function clampDescription(raw: string, fallback: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  const base = clean || fallback;
  if (base.length <= 155) return base;
  return `${base.slice(0, 152).trimEnd()}...`;
}

function buildFallbackDescription(title: string, platform: string): string {
  const label = platform === 'coursera' ? 'Coursera' : 'Udemy';
  return `Ikuti ${title} secara gratis di CourseHub. Akses kursus ${label} pilihan ini sebelum kuota atau masa gratisnya habis.`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const courseId = extractCourseIdFromSlug(id);

  if (!courseId) {
    return {
      title: { absolute: 'Kursus Tidak Ditemukan — CourseHub' },
      description: 'Kursus yang Anda cari tidak ditemukan di CourseHub.',
    };
  }

  try {
    const row = await getCourseById(courseId);
    if (!row) {
      return {
        title: { absolute: 'Kursus Tidak Ditemukan — CourseHub' },
        description: 'Kursus yang Anda cari tidak ditemukan di CourseHub.',
      };
    }

    const title = row.title?.trim() || 'Kursus Gratis CourseHub';
    const platform = row.platform === 'coursera' ? 'coursera' : 'udemy';
    const description = clampDescription(
      row.description_id || row.description_en || '',
      buildFallbackDescription(title, platform)
    );
    const image = sanitizeHttpsUrl(row.image, DEFAULT_OG_IMAGE);
    const canonicalSlug = buildCourseSlug(row.title || 'Untitled Course', row.id);
    const coursePath = `/course/${canonicalSlug}`;
    const courseUrl = `${SITE_URL}${coursePath}`;
    const metaTitle = `${title} — Gratis di CourseHub`;

    return {
      title: { absolute: metaTitle },
      description,
      alternates: { canonical: coursePath },
      openGraph: {
        url: courseUrl,
        siteName: 'CourseHub',
        locale: 'id_ID',
        alternateLocale: ['en_US'],
        type: 'article',
        title: metaTitle,
        description,
        images: [
          {
            url: image,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: metaTitle,
        description,
        images: [image],
      },
    };
  } catch (err) {
    console.error('[COURSE] Gagal mengambil metadata kursus:', err);
    return {
      title: { absolute: 'Kursus Gratis — CourseHub' },
      description: 'Kursus gratis pilihan CourseHub dari Udemy dan Coursera.',
    };
  }
}

export default async function CoursePage({ params }: PageProps) {
  const { id } = await params;
  const courseId = extractCourseIdFromSlug(id);
  if (!courseId) notFound();

  let row: CourseRow | null;
  try {
    row = await getCourseById(courseId);
  } catch (err) {
    console.error('[COURSE] Gagal mengambil data kursus:', err);
    throw err;
  }

  if (!row) notFound();

  const course = mapDbCourse(row, 0);
  const canonicalSlug = buildCourseSlug(course.title, course.id);
  if (id !== canonicalSlug) {
    permanentRedirect(`/course/${canonicalSlug}`);
  }

  const category = row.category || 'IT & Software';

  let relatedCourses: Course[] = [];
  try {
    const relatedRows = await getRelatedCourses(category, row.id, 3);
    relatedCourses = relatedRows.map((relatedRow, index) => mapDbCourse(relatedRow, index));
  } catch (err) {
    console.error('[COURSE] Gagal mengambil kursus terkait:', err);
  }

  const platform = row.platform === 'coursera' ? 'coursera' : 'udemy';
  const description =
    [row.description_id, row.description_en].find((value) => value && value.trim())?.trim() ||
    buildFallbackDescription(course.title, platform);
  const providerName =
    platform === 'coursera'
      ? row.provider || course.instructor || 'Coursera'
      : course.instructor || 'Udemy';
  const courseUrl = `${SITE_URL}/course/${canonicalSlug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description,
    provider: {
      '@type': 'Organization',
      name: providerName,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: courseUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <CourseDetail course={course} relatedCourses={relatedCourses} />
    </>
  );
}
