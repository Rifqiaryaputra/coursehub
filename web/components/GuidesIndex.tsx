'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Footer from './Footer';
import Navbar from './Navbar';
import { GUIDES } from '@/lib/guides';
import { I18N, TELEGRAM_CHANNEL_URL, type Lang } from '@/lib/i18n';

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatGuideDate(iso: string, lang: Lang): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  const monthName = (lang === 'id' ? MONTHS_ID : MONTHS_EN)[month - 1] || '';
  return lang === 'id' ? `${day} ${monthName} ${year}` : `${monthName} ${day}, ${year}`;
}

export const GUIDE_UI = {
  id: {
    eyebrow: 'PANDUAN BELAJAR',
    title: 'Panduan Kursus Gratis',
    subtitle:
      'Artikel praktis seputar kupon Udemy, kursus Coursera, roadmap belajar, dan tips karier IT agar Anda belajar lebih terarah tanpa biaya.',
    readMore: 'Baca panduan',
    home: 'Katalog',
    guides: 'Panduan',
    updated: 'Diperbarui',
    related: 'Panduan lainnya',
    backToGuides: 'Kembali ke semua panduan',
    ctaTitle: 'Siap mulai belajar?',
    ctaSubtitle:
      'Temukan kursus gratis dari Udemy dan Coursera yang sedang aktif hari ini di katalog CourseHub.',
    ctaCatalog: 'Lihat Katalog Kursus Gratis',
    ctaTelegram: 'Gabung Channel Telegram',
    articleCount: (count: number) => `${count} artikel panduan`,
  },
  en: {
    eyebrow: 'LEARNING GUIDES',
    title: 'Free Course Guides',
    subtitle:
      'Practical articles about Udemy coupons, Coursera courses, learning roadmaps, and IT career tips so you can learn with clearer direction at no cost.',
    readMore: 'Read guide',
    home: 'Catalog',
    guides: 'Guides',
    updated: 'Updated',
    related: 'More guides',
    backToGuides: 'Back to all guides',
    ctaTitle: 'Ready to start learning?',
    ctaSubtitle:
      'Find free courses from Udemy and Coursera that are active today in the CourseHub catalog.',
    ctaCatalog: 'Browse Free Courses',
    ctaTelegram: 'Join Telegram Channel',
    articleCount: (count: number) => `${count} guide articles`,
  },
} as const;

export default function GuidesIndex() {
  const [lang, setLang] = useState<Lang>('id');
  const t = I18N[lang];
  const ui = GUIDE_UI[lang];

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('coursehub_lang');
      if (savedLang === 'en' || savedLang === 'id') setLang(savedLang);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'id' ? 'Panduan Kursus Gratis | CourseHub' : 'Free Course Guides | CourseHub';
  }, [lang]);

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('coursehub_lang', nextLang);
    } catch {}
  };

  return (
    <>
      <Navbar
        lang={lang}
        t={t}
        onLanguageChange={setLanguage}
        onResetAll={() => {
          window.location.href = '/';
        }}
        onShowToast={() => {}}
      />

      <main className="relative flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 overflow-x-clip">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-1.5 text-xs sm:text-[13px] text-[#6d756c] dark:text-[#9ca39b] min-w-0"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 shrink-0 font-medium hover:text-forest-700 dark:hover:text-matcha-300 transition-colors"
          >
            <svg
              className="w-3.5 h-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>{ui.home}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-semibold text-[#141714] dark:text-[#f2f4f1]">{ui.guides}</span>
        </nav>

        <header className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-matcha-300">
            {ui.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[#141714] dark:text-[#f2f4f1]">
            {ui.title}
          </h1>
          <p className="mt-3.5 text-sm sm:text-base text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
            {ui.subtitle}
          </p>
          <p className="mt-3 text-xs font-semibold text-[#7c847b] dark:text-[#8a9189]">
            {ui.articleCount(GUIDES.length)}
          </p>
        </header>

        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {GUIDES.map((guide, index) => {
            const content = guide.content[lang];
            return (
              <article
                key={guide.slug}
                className="flex flex-col rounded-2xl bg-white dark:bg-[#161a16] border border-[#e3e8de] dark:border-[#222722] shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-full bg-matcha-100 dark:bg-matcha-400/15 px-2.5 py-1 text-[11px] font-bold text-forest-700 dark:text-matcha-300">
                    {content.category}
                  </span>
                  <span className="text-[11px] font-semibold text-[#8a9189] dark:text-[#7c847b]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h2 className="mt-4 text-lg sm:text-xl font-extrabold tracking-tight leading-snug text-[#141714] dark:text-[#f2f4f1]">
                  <Link
                    href={`/panduan/${guide.slug}`}
                    className="hover:text-forest-700 dark:hover:text-matcha-300 transition-colors"
                  >
                    {content.title}
                  </Link>
                </h2>

                <p className="mt-2.5 flex-1 text-[13px] sm:text-sm text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
                  {content.excerpt}
                </p>

                <div className="mt-5 pt-4 border-t border-[#e8ede3] dark:border-[#1c211c] flex items-center justify-between gap-3">
                  <span className="text-[11px] sm:text-xs text-[#7c847b] dark:text-[#8a9189]">
                    {content.readingTime} · {ui.updated} {formatGuideDate(guide.updatedAt, lang)}
                  </span>
                  <Link
                    href={`/panduan/${guide.slug}`}
                    className="shrink-0 text-xs sm:text-sm font-bold text-forest-700 dark:text-matcha-300 hover:underline"
                  >
                    {ui.readMore} →
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        <section className="mt-10 rounded-3xl p-5 sm:p-7 bg-matcha-100/80 dark:bg-matcha-400/10 border border-matcha-200 dark:border-matcha-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
              {ui.ctaTitle}
            </h2>
            <p className="mt-1.5 text-[13px] sm:text-sm text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed">
              {ui.ctaSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="h-10 px-4 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-sm font-bold inline-flex items-center justify-center transition-colors"
            >
              {ui.ctaCatalog}
            </Link>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-xl bg-white dark:bg-[#161a16] border border-[#e3e8de] dark:border-[#222722] text-[#2c322c] dark:text-[#d8ddd6] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#f3f6ef] dark:hover:bg-[#1d221d] transition-colors"
            >
              {ui.ctaTelegram}
            </a>
          </div>
        </section>
      </main>

      <Footer t={t} />
    </>
  );
}
