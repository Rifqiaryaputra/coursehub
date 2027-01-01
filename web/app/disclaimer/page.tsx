import type { Metadata } from 'next';
import TrustPage from '@/components/TrustPage';

const TITLE = 'Penyangkalan';
const DESCRIPTION =
  'Penyangkalan CourseHub: tidak berafiliasi langsung dengan Udemy maupun Coursera, merek dagang milik masing-masing platform, dan ketersediaan atau kuota kupon gratis dapat berubah sewaktu-waktu.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/disclaimer' },
  openGraph: {
    url: 'https://coursehub.web.id/disclaimer',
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

export default function DisclaimerPage() {
  return <TrustPage pageKey="disclaimer" />;
}
