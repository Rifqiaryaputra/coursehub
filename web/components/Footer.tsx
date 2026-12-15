'use client';

import { copyText } from '@/lib/clipboard';
import type { Dictionary } from '@/lib/i18n';
import { WA_CHANNEL_URL } from '@/lib/i18n';

type Props = {
  t: Dictionary;
  onShowToast: (message: string) => void;
};

export default function Footer({ t, onShowToast }: Props) {
  const copyWaChannel = async () => {
    await copyText(WA_CHANNEL_URL);
    onShowToast(t.toastWaCopied);
  };

  return (
    <footer className="mt-14 bg-white/80 dark:bg-[#121512]/90 backdrop-blur-md border-t border-[#e2e8dc] dark:border-[#1f241f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#e8ede3] dark:border-[#1c211c]">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-matcha-400 flex items-center justify-center text-obsidian-950 shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <span className="text-base font-bold tracking-tight text-[#141714] dark:text-[#f2f4f1]">CourseHub</span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">{t.footerDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={copyWaChannel}
              className="h-9 px-3.5 rounded-xl bg-[#f2f6ee] dark:bg-[#1a1f1a] hover:bg-matcha-100 dark:hover:bg-matcha-400/15 text-xs font-semibold text-[#141714] dark:text-[#f2f4f1] flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-forest-700 dark:text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              <span>{t.footerWaBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="h-9 px-3.5 rounded-xl bg-[#f2f6ee] dark:bg-[#1a1f1a] hover:bg-[#e5ecde] dark:hover:bg-[#232823] text-xs font-semibold text-[#4d544c] dark:text-[#b2b9b1] flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
              </svg>
              <span>{t.footerTopBtn}</span>
            </button>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7c847b] dark:text-[#788077]">
          <span>{t.footerLeft}</span>
          <span>{t.footerRight}</span>
        </div>
      </div>
    </footer>
  );
}
