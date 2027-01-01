import type { MetadataRoute } from 'next';
import { getActiveCoursesForSitemap } from '@/lib/courses';
import { buildCourseSlug } from '@/lib/slug';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://coursehub.web.id';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1,
    },
    ...['/about', '/privacy-policy', '/contact', '/disclaimer'].map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ];

  try {
    const rows = await getActiveCoursesForSitemap();
    for (const row of rows) {
      entries.push({
        url: `${SITE_URL}/course/${buildCourseSlug(row.title || 'Untitled Course', row.id)}`,
        lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
      });
    }
  } catch (err) {
    console.error('[SITEMAP] Gagal mengambil daftar kursus aktif:', err);
  }

  return entries;
}
