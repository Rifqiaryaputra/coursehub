import type { MetadataRoute } from 'next';
import { getActiveCoursesForSitemap } from '@/lib/courses';
import { GUIDES } from '@/lib/guides';
import { buildCourseSlug } from '@/lib/slug';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://coursehub.web.id';

const STATIC_PAGES = ['/about', '/privacy-policy', '/contact', '/disclaimer', '/panduan'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 1,
    },
    ...STATIC_PAGES.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/panduan/${guide.slug}`,
      lastModified: new Date(guide.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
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
