'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CourseHubMascot from './CourseHubMascot';
import type { Lang } from '@/lib/i18n';

type ErrorKind = '404' | '500' | '503';

type Copy = {
  badge: string;
  title: string;
  desc: string;
  primary: string;
  secondary?: string;
  tip: string;
};

type Props = {
  kind: ErrorKind;
  onRetry?: () => void;
};

const COPY: Record<ErrorKind, Record<Lang, Copy>> = {
  '404': {
    id: {
      badge: 'ERROR 404',
      title: 'Waduh, halamannya nyasar!',
      desc: 'Halaman yang kamu cari tidak ada, sudah dipindahkan, atau tautannya salah ketik.',
      primary: 'Kembali ke Beranda',
      tip: 'Tip: cek ulang alamat URL atau mulai dari katalog kursus gratis di beranda.',
    },
    en: {
      badge: 'ERROR 404',
      title: 'Oops, page not found!',
      desc: "The page you're looking for doesn't exist, has been moved, or the link is mistyped.",
      primary: 'Back to Home',
      tip: 'Tip: double-check the URL or start from the free course catalog on the homepage.',
    },
  },
  '500': {
    id: {
      badge: 'ERROR 500',
      title: 'Ups, ada gangguan di server!',
      desc: 'Sistem kami sedang mengalami kendala saat memproses permintaanmu. Coba muat ulang sebentar lagi, ya.',
      primary: 'Coba Lagi',
      secondary: 'Kembali ke Beranda',
      tip: 'Jika masalah berlanjut, tunggu beberapa saat lalu muat ulang halaman ini.',
    },
    en: {
      badge: 'ERROR 500',
      title: 'Oops, something went wrong on the server!',
      desc: 'Our system ran into a problem while processing your request. Please try again in a moment.',
      primary: 'Try Again',
      secondary: 'Back to Home',
      tip: 'If the problem persists, wait a moment and reload this page.',
    },
  },
  '503': {
    id: {
      badge: 'MAINTENANCE',
      title: 'Sedang perawatan sebentar',
      desc: 'Kami sedang merapikan sistem dan memperbarui katalog kursus. Halaman akan segera kembali normal.',
      primary: 'Kembali ke Beranda',
      tip: 'Terima kasih sudah menunggu. Kupon terbaru akan segera hadir lagi.',
    },
    en: {
      badge: 'MAINTENANCE',
      title: 'Back shortly — under maintenance',
      desc: "We're tuning things up and refreshing the course catalog. Everything will be back to normal shortly.",
      primary: 'Back to Home',
      tip: 'Thanks for your patience. Fresh coupons will be back soon.',
    },
  },
};

const BADGE_STYLES: Record<ErrorKind, string> = {
  '404':
    'bg-matcha-100 text-forest-700 border-matcha-300/70 dark:bg-matcha-400/15 dark:text-matcha-300 dark:border-matcha-400/25',
  '500':
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/25',
  '503':
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25',
};

const BADGE_DOT: Record<ErrorKind, string> = {
  '404': 'bg-forest-600 dark:bg-matcha-400',
  '500': 'bg-rose-500 dark:bg-rose-400',
  '503': 'bg-amber-500 dark:bg-amber-400',
};

const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-sm font-bold shadow-[0_4px_16px_rgba(152,203,116,0.35)] hover:shadow-[0_6px_22px_rgba(152,203,116,0.45)] active:scale-[0.97] transition-all duration-200';

const SECONDARY_BTN =
  'inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-white dark:bg-[#1a1f1a] border border-[#e2e8dc] dark:border-[#262c26] text-[#4d544c] dark:text-[#c8cfc6] hover:bg-[#eef2e9] dark:hover:bg-[#222822] text-sm font-semibold active:scale-[0.97] transition-all duration-200';

export default function ErrorStatePage({ kind, onRetry }: Props) {
  const [lang, setLang] = useState<Lang>('id');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('coursehub_lang');
      if (saved === 'en' || saved === 'id') setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('coursehub_lang', nextLang);
    } catch {}
  };

  const toggleTheme = () => {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    try {
      localStorage.setItem('coursehub_theme', isDark ? 'dark' : 'light');
    } catch {}
  };

  const content = COPY[kind][lang];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center shrink-0"
            aria-label={lang === 'id' ? 'CourseHub — Kembali ke Beranda' : 'CourseHub — Back to Home'}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-coursehub-light.png"
              alt="CourseHub"
              className="h-10 sm:h-12 w-auto object-contain block dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-coursehub-dark.png"
              alt="CourseHub"
              className="h-10 sm:h-12 w-auto object-contain hidden dark:block"
            />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 h-9 rounded-xl bg-[#e7ebe2] dark:bg-[#1a1e1a]"
            >
              <button
                type="button"
                onClick={() => setLanguage('id')}
                aria-pressed={lang === 'id'}
                className={`h-full px-2.5 rounded-[9px] text-xs font-semibold transition-all ${
                  lang === 'id'
                    ? 'bg-white dark:bg-[#2a3029] text-[#141714] dark:text-[#f2f4f1] shadow-sm'
                    : 'text-[#5c635b] dark:text-[#9ca39b] hover:text-[#141714] dark:hover:text-[#f2f4f1]'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={lang === 'en'}
                className={`h-full px-2.5 rounded-[9px] text-xs font-semibold transition-all ${
                  lang === 'en'
                    ? 'bg-white dark:bg-[#2a3029] text-[#141714] dark:text-[#f2f4f1] shadow-sm'
                    : 'text-[#5c635b] dark:text-[#9ca39b] hover:text-[#141714] dark:hover:text-[#f2f4f1]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              title={lang === 'id' ? 'Ganti Tema' : 'Toggle Theme'}
              aria-label={lang === 'id' ? 'Ganti Tema' : 'Toggle Theme'}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#1a1e1a] text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#eef1ea] dark:hover:bg-obsidian-800 shadow-sm flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 block dark:hidden" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
              <svg className="w-4 h-4 hidden dark:block" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="relative flex-1 flex items-center justify-center px-4 py-10 sm:py-16 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-matcha-300/25 dark:bg-matcha-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-forest-600/10 dark:bg-obsidian-800/60 blur-3xl"
        />

        <section className="animate-fade-up relative w-full max-w-xl text-center">
          <div className="relative mx-auto mb-3 w-56 sm:w-64">
            <div
              aria-hidden="true"
              className="absolute inset-6 rounded-full bg-matcha-300/30 dark:bg-matcha-400/10 blur-2xl"
            />
            <CourseHubMascot variant={kind} className="relative w-full h-auto" />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold tracking-wider ${BADGE_STYLES[kind]}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${BADGE_DOT[kind]}`} aria-hidden="true" />
            {content.badge}
          </span>

          <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-[#141714] dark:text-[#f2f4f1] text-balance">
            {content.title}
          </h1>

          <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-[#5c635b] dark:text-[#9ca39b] leading-relaxed text-balance">
            {content.desc}
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            {onRetry ? (
              <>
                <button type="button" onClick={onRetry} className={PRIMARY_BTN}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v6h6M20 20v-6h-6M5.636 18.364a9 9 0 010-12.728M18.364 5.636a9 9 0 010 12.728"
                    />
                  </svg>
                  {content.primary}
                </button>
                <Link href="/" className={SECONDARY_BTN}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5"
                    />
                  </svg>
                  {content.secondary ?? 'Kembali ke Beranda'}
                </Link>
              </>
            ) : (
              <Link href="/" className={PRIMARY_BTN}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5"
                  />
                </svg>
                {content.primary}
              </Link>
            )}
          </div>

          <p className="mt-6 text-xs text-[#7a8279] dark:text-[#7f877e] leading-relaxed">
            {content.tip}
          </p>
        </section>
      </main>
    </div>
  );
}
