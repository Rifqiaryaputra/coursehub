'use client';

import { copyText } from '@/lib/clipboard';
import type { Dictionary, Lang } from '@/lib/i18n';
import { WA_CHANNEL_URL } from '@/lib/i18n';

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

  const copyWaChannel = async () => {
    await copyText(WA_CHANNEL_URL);
    onShowToast(t.toastWaCopied);
  };

  const activeCls =
    'h-full px-2.5 rounded-[9px] text-xs font-semibold bg-white dark:bg-[#2a3029] text-[#141714] dark:text-[#f2f4f1] shadow-sm transition-all';
  const idleCls =
    'h-full px-2.5 rounded-[9px] text-xs font-semibold text-[#5c635b] dark:text-[#9ca39b] hover:text-[#141714] dark:hover:text-[#f2f4f1] transition-all';

  return (
    <header className="sticky top-0 z-30 bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onResetAll();
            }}
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="CourseHub"
          >
            <div className="w-9 h-9 rounded-xl bg-matcha-400 group-hover:bg-matcha-300 flex items-center justify-center text-obsidian-950 shadow-sm transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <span className="text-[16px] font-bold tracking-tight text-[#141714] dark:text-[#f2f4f1]">CourseHub</span>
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

          <button
            type="button"
            onClick={copyWaChannel}
            className="h-9 px-3 sm:px-3.5 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span className="hidden sm:inline">{t.navWa}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
