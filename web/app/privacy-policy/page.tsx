import type { Metadata } from 'next';
import TrustPage from '@/components/TrustPage';

const TITLE = 'Kebijakan Privasi';
const DESCRIPTION =
  'Kebijakan Privasi CourseHub: penggunaan cookie pihak ketiga termasuk DoubleClick/Google untuk iklan, tautan Pengaturan Iklan Google, dan komitmen tidak menyimpan data pribadi sensitif.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/privacy-policy' },
  openGraph: {
    url: 'https://coursehub.web.id/privacy-policy',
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

export default function PrivacyPolicyPage() {
  return <TrustPage pageKey="privacy-policy" />;
}
