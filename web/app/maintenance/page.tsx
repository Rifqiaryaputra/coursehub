import type { Metadata } from 'next';
import ErrorStatePage from '@/components/ErrorStatePage';

export const metadata: Metadata = {
  title: 'Maintenance — Sedang Perawatan',
  description: 'CourseHub sedang dalam perawatan. Silakan kembali lagi sebentar lagi.',
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return <ErrorStatePage kind="503" />;
}
