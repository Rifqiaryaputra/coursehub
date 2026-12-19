import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CourseCatalog from '@/components/CourseCatalog';
import { getCourseById, getCourses } from '@/lib/courses';
import { mapDbCourse } from '@/lib/mappers';
import { sanitizeHttpsUrl } from '@/lib/url';
import type { Course } from '@/lib/types';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://coursehub.web.id';
const SITE_TITLE = 'CourseHub — Katalog Kursus Gratis (Udemy & Coursera)';
const SITE_DESCRIPTION =
  'Kumpulan kupon kursus Udemy 100% gratis dan kursus gratis Coursera tanpa kartu kredit yang diperbarui otomatis setiap hari.';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-coursehub.jpg`;

type PageProps = {
  searchParams: Promise<{ course?: string | string[] }>;
};

function defaultMetadata(): Metadata {
  return {
    title: { absolute: SITE_TITLE },
    description: SITE_DESCRIPTION,
    alternates: { canonical: '/' },
    openGraph: {
      url: SITE_URL,
      siteName: 'CourseHub',
      locale: 'id_ID',
      alternateLocale: ['en_US'],
      type: 'website',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: 'CourseHub — Katalog Kursus Gratis (Udemy & Coursera)',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawCourse = Array.isArray(params.course) ? params.course[0] : params.course;
  const courseId = Number(rawCourse);

  if (!rawCourse || !Number.isInteger(courseId) || courseId <= 0) {
    return defaultMetadata();
  }

  try {
    const row = await getCourseById(courseId);
    if (!row) return defaultMetadata();

    const title = row.title?.trim() || 'Kursus Gratis CourseHub';
    const platformLabel = row.platform === 'coursera' ? 'Coursera' : 'Udemy';
    const description =
      (row.description_id || row.description_en || '').trim().slice(0, 300) ||
      `Kursus gratis ${platformLabel} pilihan CourseHub. Salin kupon atau akses langsung sebelum kuota habis.`;
    const image = sanitizeHttpsUrl(row.image, DEFAULT_OG_IMAGE);
    const courseUrl = `${SITE_URL}/?course=${encodeURIComponent(String(row.id))}`;

    return {
      title,
      description,
      alternates: { canonical: `/?course=${encodeURIComponent(String(row.id))}` },
      openGraph: {
        url: courseUrl,
        siteName: 'CourseHub',
        locale: 'id_ID',
        alternateLocale: ['en_US'],
        type: 'article',
        title,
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
        title,
        description,
        images: [image],
      },
    };
  } catch (err) {
    console.error('[PAGE] Gagal mengambil metadata kursus:', err);
    return defaultMetadata();
  }
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawCourse = Array.isArray(params.course) ? params.course[0] : params.course;
  if (rawCourse) {
    const legacyCourseId = Number(rawCourse);
    if (Number.isInteger(legacyCourseId) && legacyCourseId > 0) {
      redirect(`/course/${legacyCourseId}`);
    }
  }

  let initialCourses: Course[] = [];

  try {
    const rows = await getCourses();
    initialCourses = rows.map((row, index) => mapDbCourse(row, index));
  } catch (err) {
    console.error('[PAGE] Gagal mengambil kursus awal dari PostgreSQL:', err);
  }

  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <CourseCatalog initialCourses={initialCourses} />
    </Suspense>
  );
}
