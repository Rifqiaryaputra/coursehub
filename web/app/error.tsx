'use client';

import { useEffect } from 'react';
import ErrorStatePage from '@/components/ErrorStatePage';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    console.error('[CourseHub] Terjadi error pada halaman:', error);
  }, [error]);

  return <ErrorStatePage kind="500" onRetry={reset} />;
}
