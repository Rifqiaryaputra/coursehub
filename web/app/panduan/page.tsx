import type { Metadata } from 'next';
import GuidesIndex from '@/components/GuidesIndex';

const TITLE = 'Panduan Kursus Gratis';
const DESCRIPTION =
  'Panduan belajar dan tips praktis seputar kupon Udemy, sertifikat gratis Coursera, roadmap belajar Python, perbandingan platform, dan karier IT.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/panduan' },
  openGraph: {
    url: 'https://coursehub.web.id/panduan',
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

export default function GuidesPage() {
  return <GuidesIndex />;
}
