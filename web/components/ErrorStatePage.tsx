'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CourseHubMascot from './CourseHubMascot';
import type { Lang } from '@/lib/i18n';

type ErrorKind = '404' | '500' | '503';

type Copy = {
  title: string;
  desc: string;
  primary: string;
  tip: string;
};

type Props = {
  kind: ErrorKind;
};

const COPY: Record<ErrorKind, Record<Lang, Copy>> = {
  '404': {
    id: {
      title: 'Waduh, halamannya nyasar!',
      desc: 'Halaman yang kamu cari tidak ada, sudah dipindahkan, atau tautannya salah ketik.',
      primary: 'Kembali ke Beranda',
      tip: 'Tip: cek ulang alamat URL atau mulai dari katalog kursus gratis di beranda.',
    },
    en: {
      title: 'Oops, page not found!',
      desc: "The page you're looking for doesn't exist, has been moved, or the link is mistyped.",
      primary: 'Back to Home',
      tip: 'Tip: double-check the URL or start from the free course catalog on the homepage.',
    },
  },
  '500': {
    id: {
      title: 'Ups, ada gangguan di server!',
      desc: 'Sistem kami sedang mengalami kendala saat memproses permintaanmu. Coba muat ulang sebentar lagi, ya.',
      primary: 'Kembali ke Beranda',
      tip: 'Jika masalah berlanjut, tunggu beberapa saat lalu muat ulang halaman ini.',
    },
    en: {
      title: 'Oops, something went wrong on the server!',
      desc: 'Our system ran into a problem while processing your request. Please try again in a moment.',
      primary: 'Back to Home',
      tip: 'If the problem persists, wait a moment and reload this page.',
    },
  },
  '503': {
    id: {
      title: 'Sedang perawatan sebentar',
      desc: 'Kami sedang merapikan sistem dan memperbarui katalog kursus. Halaman akan segera kembali normal.',
      primary: 'Kembali ke Beranda',
      tip: 'Terima kasih sudah menunggu. Kupon terbaru akan segera hadir lagi.',
    },
    en: {
      title: 'Back shortly — under maintenance',
      desc: "We're tuning things up and refreshing the course catalog. Everything will be back to normal shortly.",
      primary: 'Back to Home',
      tip: 'Thanks for your patience. Fresh coupons will be back soon.',
    },
  },
};

const CODE_COLOR: Record<ErrorKind, string> = {
  '404': 'text-forest-700 dark:text-matcha-400',
  '500': 'text-rose-500 dark:text-rose-400',
  '503': 'text-amber-500 dark:text-amber-400',
};

const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 h-11 px-7 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-sm font-bold shadow-[0_4px_16px_rgba(152,203,116,0.35)] hover:shadow-[0_6px_22px_rgba(152,203,116,0.45)] active:scale-[0.97] transition-all duration-200';

export default function ErrorStatePage({ kind }: Props) {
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
      <header className="sticky top-0 z-50 bg-canvas-light/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-black/5 dark:border-white/5 shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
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

      <main className="relative flex-1 flex items-center justify-center px-4 py-12 sm:py-16 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-matcha-300/25 dark:bg-matcha-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-forest-600/10 dark:bg-obsidian-800/60 blur-3xl"
        />

        <div className="animate-fade-up relative max-w-3xl w-full flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-center md:text-left">
          <CourseHubMascot
            variant={kind}
            className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 shrink-0"
          />

          <div className="flex flex-col items-center md:items-start max-w-md">
            <div
              aria-hidden="true"
              className={`text-6xl sm:text-7xl md:text-8xl font-black leading-none tracking-tighter select-none mb-2 ${CODE_COLOR[kind]}`}
            >
              {kind}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
              {content.title}
            </h1>

            <p className="mt-2.5 text-sm sm:text-[15px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
              {content.desc}
            </p>

            <Link href="/" className={`${PRIMARY_BTN} mt-6`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5"
                />
              </svg>
              {content.primary}
            </Link>

            <p className="mt-5 text-xs text-[#7c847b] dark:text-[#6f776e]">{content.tip}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
