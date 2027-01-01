import type { Metadata } from 'next';
import TrustPage from '@/components/TrustPage';

const TITLE = 'Tentang Kami';
const DESCRIPTION =
  'Kenali CourseHub, platform kurasi kursus gratis 100% dari Udemy dan Coursera yang diperbarui setiap hari untuk pelajar dan profesional Indonesia.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    url: 'https://coursehub.web.id/about',
    siteName: 'CourseHub',
    locale: 'id_ID',
    alternateLocale: ['en_US'],
    type: 'website',
    title: `${TITLE} | CourseHub`,
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} | CourseHub`,
    description: DESCRIPTION,
  },
};

export default function AboutPage() {
  return <TrustPage pageKey="about" />;
}
