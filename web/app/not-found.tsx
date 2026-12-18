import type { Metadata } from 'next';
import ErrorStatePage from '@/components/ErrorStatePage';

export const metadata: Metadata = {
  title: '404 — Halaman Tidak Ditemukan',
  description: 'Halaman yang Anda cari tidak ditemukan di CourseHub.',
};

export default function NotFound() {
  return <ErrorStatePage kind="404" />;
}
