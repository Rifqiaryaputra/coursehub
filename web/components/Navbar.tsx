'use client';

import type { Dictionary, Lang } from '@/lib/i18n';
import { WA_GROUP_URL } from '@/lib/i18n';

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
    <header className="sticky top-0 z-30 bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md shadow-[0_2px_12px_rgba(20,23,20,0.04)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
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

          <a
            href={WA_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.navWa}
            className="h-9 px-3 sm:px-4 rounded-full bg-gradient-to-b from-[#25D366] to-[#1ebe5d] hover:from-[#2ae06e] hover:to-[#20c963] text-white dark:from-[#25D366] dark:to-[#1da851] dark:text-[#0b160d] dark:font-bold ring-1 ring-black/10 dark:ring-white/15 shadow-[0_2px_10px_rgba(37,211,102,0.28)] hover:shadow-[0_4px_16px_rgba(37,211,102,0.4)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-1.5 text-xs sm:text-sm font-semibold shrink-0"
          >
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            <span className="hidden sm:inline">{t.navWa}</span>
            <span
              className="hidden sm:block w-1.5 h-1.5 rounded-full bg-white/90 dark:bg-obsidian-950/70 shadow-[0_0_0_2px_rgba(255,255,255,0.22)]"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
