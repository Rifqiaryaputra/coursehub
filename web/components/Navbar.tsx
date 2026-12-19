'use client';

import type { Dictionary, Lang } from '@/lib/i18n';
import { TELEGRAM_CHANNEL_URL } from '@/lib/i18n';

type Props = {
  lang: Lang;
  t: Dictionary;
  onLanguageChange: (lang: Lang) => void;
  onResetAll: () => void;
  onShowToast: (message: string) => void;
};

export default function Navbar({ lang, t, onLanguageChange, onResetAll, onShowToast }: Props) {
  const toggleTheme = () => {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    try {
      localStorage.setItem('coursehub_theme', isDark ? 'dark' : 'light');
    } catch {}
  };

  const activeCls =
    'h-full px-2.5 rounded-[9px] text-xs font-semibold bg-white dark:bg-[#2a3029] text-[#141714] dark:text-[#f2f4f1] shadow-sm transition-all';
  const idleCls =
    'h-full px-2.5 rounded-[9px] text-xs font-semibold text-[#5c635b] dark:text-[#9ca39b] hover:text-[#141714] dark:hover:text-[#f2f4f1] transition-all';

  return (
    <header className="sticky top-0 z-50 bg-canvas-light/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-black/5 dark:border-white/5 shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onResetAll();
            }}
            className="flex items-center shrink-0"
            aria-label="CourseHub"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-coursehub-light.png"
              alt="CourseHub"
              className="h-12 sm:h-14 w-auto object-contain block dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-coursehub-dark.png"
              alt="CourseHub"
              className="h-12 sm:h-14 w-auto object-contain hidden dark:block"
            />
          </a>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 h-9 rounded-xl bg-[#e7ebe2] dark:bg-[#1a1e1a]"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('id')}
              className={lang === 'id' ? activeCls : idleCls}
              aria-pressed={lang === 'id'}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={lang === 'en' ? activeCls : idleCls}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={t.themeTitle}
            aria-label={t.themeTitle}
            className="w-9 h-9 rounded-xl bg-[#e7ebe2] dark:bg-[#1a1e1a] hover:bg-[#dce3d6] dark:hover:bg-[#242a24] text-[#4d544c] dark:text-[#b2b9b1] flex items-center justify-center transition-colors"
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

          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.navWa}
            className="h-9 px-3 sm:px-4 rounded-xl bg-[#E8F4FD] hover:bg-[#D5EBFB] text-[#1D74B8] border border-[#BBDDF7] dark:bg-[#102638] dark:hover:bg-[#16334a] dark:text-[#6db8f2] dark:border-[#1e4a6e] transition-colors duration-200 flex items-center gap-1.5 text-xs sm:text-sm font-semibold shrink-0"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
              />
            </svg>
            <span className="hidden sm:inline">{t.navWa}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
