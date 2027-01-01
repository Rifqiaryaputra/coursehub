import type { Metadata } from 'next';
import TrustPage from '@/components/TrustPage';

const TITLE = 'Kontak';
const DESCRIPTION =
  'Hubungi CourseHub melalui Channel Telegram resmi atau email untuk pertanyaan, saran, dan pelaporan tautan kursus atau kupon gratis yang bermasalah.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: {
    url: 'https://coursehub.web.id/contact',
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

export default function ContactPage() {
  return <TrustPage pageKey="contact" />;
}
