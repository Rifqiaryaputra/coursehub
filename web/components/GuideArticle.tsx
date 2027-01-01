'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Footer from './Footer';
import Navbar from './Navbar';
import { GUIDE_UI, formatGuideDate } from './GuidesIndex';
import { GUIDES, getGuideBySlug, type GuideBlock } from '@/lib/guides';
import { I18N, TELEGRAM_CHANNEL_URL, type Lang } from '@/lib/i18n';

type Props = {
  slug: string;
};

function Block({ block }: { block: GuideBlock }) {
  if (block.type === 'heading') {
    return (
      <h2 className="mt-8 text-lg sm:text-xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
        {block.text}
      </h2>
    );
  }

  if (block.type === 'list') {
    return (
      <ul className="mt-4 space-y-2.5">
        {block.items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2.5 text-[13.5px] sm:text-[15px] text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed"
          >
            <span
              aria-hidden="true"
              className="mt-[7px] w-1.5 h-1.5 rounded-full bg-matcha-500 dark:bg-matcha-400 shrink-0"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p className="mt-3 text-[13.5px] sm:text-[15px] text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed">
      {block.text}
    </p>
  );
}

export default function GuideArticle({ slug }: Props) {
  const [lang, setLang] = useState<Lang>('id');
  const t = I18N[lang];
  const ui = GUIDE_UI[lang];
  const guide = getGuideBySlug(slug);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('coursehub_lang');
      if (savedLang === 'en' || savedLang === 'id') setLang(savedLang);
    } catch {}
  }, []);

  useEffect(() => {
    if (!guide) return;
    const content = guide.content[lang];
    document.documentElement.lang = lang;
    document.title = `${content.title} | CourseHub`;
  }, [lang, guide]);

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('coursehub_lang', nextLang);
    } catch {}
  };

  if (!guide) {
    return null;
  }

  const content = guide.content[lang];
  const related = GUIDES.filter((item) => item.slug !== guide.slug).slice(0, 2);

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

      <main className="relative flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 overflow-x-clip">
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
          <Link
            href="/panduan"
            className="shrink-0 font-medium hover:text-forest-700 dark:hover:text-matcha-300 transition-colors"
          >
            {ui.guides}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-semibold text-[#141714] dark:text-[#f2f4f1]">
            {content.title}
          </span>
        </nav>

        <article className="bg-white dark:bg-[#161a16] rounded-3xl p-5 sm:p-8 lg:p-10 shadow-[0_4px_24px_rgba(20,23,20,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e6ece0] dark:border-[#242a24]">
          <header className="pb-6 border-b border-[#e8ede3] dark:border-[#1c211c]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-matcha-100 dark:bg-matcha-400/15 px-2.5 py-1 text-[11px] font-bold text-forest-700 dark:text-matcha-300">
                {content.category}
              </span>
              <span className="text-xs text-[#7c847b] dark:text-[#8a9189]">
                {content.readingTime} · {ui.updated} {formatGuideDate(guide.updatedAt, lang)}
              </span>
            </div>
            <h1 className="mt-3.5 text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-tight text-[#141714] dark:text-[#f2f4f1]">
              {content.title}
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
              {content.excerpt}
            </p>
          </header>

          <div className="pt-2 pb-2">
            {content.blocks.map((block, index) => (
              <Block key={`${block.type}-${index}`} block={block} />
            ))}
          </div>

          <footer className="mt-8 pt-5 border-t border-[#e8ede3] dark:border-[#1c211c]">
            <Link
              href="/panduan"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 dark:text-matcha-300 hover:underline"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              {ui.backToGuides}
            </Link>
          </footer>
        </article>

        <section className="mt-8">
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
            {ui.related}
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((item) => {
              const relatedContent = item.content[lang];
              return (
                <Link
                  key={item.slug}
                  href={`/panduan/${item.slug}`}
                  className="group rounded-2xl bg-white dark:bg-[#161a16] border border-[#e3e8de] dark:border-[#222722] p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,23,20,0.03)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] hover:border-matcha-300 dark:hover:border-matcha-400/40 transition-colors"
                >
                  <span className="text-[11px] font-bold text-forest-700 dark:text-matcha-300">
                    {relatedContent.category}
                  </span>
                  <p className="mt-1.5 text-sm font-bold leading-snug text-[#141714] dark:text-[#f2f4f1] group-hover:text-forest-700 dark:group-hover:text-matcha-300 transition-colors">
                    {relatedContent.title}
                  </p>
                  <span className="mt-2 block text-xs font-semibold text-[#7c847b] dark:text-[#8a9189]">
                    {relatedContent.readingTime}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-8 rounded-3xl p-5 sm:p-6 bg-matcha-100/80 dark:bg-matcha-400/10 border border-matcha-200 dark:border-matcha-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
              {ui.ctaTitle}
            </h2>
            <p className="mt-1.5 text-[13px] text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed">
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
