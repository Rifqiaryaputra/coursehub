import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GuideArticle from '@/components/GuideArticle';
import { GUIDES, getGuideBySlug } from '@/lib/guides';

const SITE_URL = 'https://coursehub.web.id';

export const dynamicParams = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title: 'Panduan Tidak Ditemukan',
      description: 'Artikel panduan yang Anda cari tidak ditemukan di CourseHub.',
    };
  }

  const content = guide.content.id;
  const path = `/panduan/${guide.slug}`;

  return {
    title: { absolute: `${content.title} | CourseHub` },
    description: content.excerpt,
    alternates: { canonical: path },
    openGraph: {
      url: `${SITE_URL}${path}`,
      siteName: 'CourseHub',
      locale: 'id_ID',
      alternateLocale: ['en_US'],
      type: 'article',
      title: content.title,
      description: content.excerpt,
    },
    twitter: {
      card: 'summary_large_image',
      title: content.title,
      description: content.excerpt,
    },
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  return <GuideArticle slug={guide.slug} />;
}
