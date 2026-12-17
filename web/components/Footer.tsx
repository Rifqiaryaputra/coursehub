'use client';

import type { Dictionary } from '@/lib/i18n';
import { WA_GROUP_URL } from '@/lib/i18n';

type Props = {
  t: Dictionary;
};

export default function Footer({ t }: Props) {
  return (
    <footer className="mt-14 bg-white/80 dark:bg-[#121512]/90 backdrop-blur-md border-t border-[#e2e8dc] dark:border-[#1f241f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#e8ede3] dark:border-[#1c211c]">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-coursehub-light.png"
                alt="CourseHub"
                className="h-10 sm:h-11 w-auto object-contain block dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-coursehub-dark.png"
                alt="CourseHub"
                className="h-10 sm:h-11 w-auto object-contain hidden dark:block"
              />
            </div>
            <p className="text-xs sm:text-[13px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">{t.footerDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={WA_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-4 rounded-full bg-gradient-to-b from-[#25D366] to-[#1ebe5d] hover:from-[#2ae06e] hover:to-[#20c963] text-white dark:from-[#25D366] dark:to-[#1da851] dark:text-[#0b160d] dark:font-bold ring-1 ring-black/10 dark:ring-white/15 shadow-[0_2px_10px_rgba(37,211,102,0.28)] hover:shadow-[0_4px_16px_rgba(37,211,102,0.4)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-1.5 text-xs font-semibold"
            >
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              <span>{t.footerWaBtn}</span>
            </a>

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

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5c635b] dark:text-[#9ca39b]">
          <span>{t.footerLeft}</span>
          <span>{t.footerRight}</span>
        </div>
      </div>
    </footer>
  );
}
