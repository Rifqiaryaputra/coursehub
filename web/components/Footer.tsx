'use client';

import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n';
import { TELEGRAM_CHANNEL_URL } from '@/lib/i18n';

const TRUST_LINKS = [
  { href: '/about', key: 'footerAbout' },
  { href: '/privacy-policy', key: 'footerPrivacy' },
  { href: '/contact', key: 'footerContact' },
  { href: '/disclaimer', key: 'footerDisclaimer' },
  { href: '/panduan', key: 'footerGuides' },
] as const;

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
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-xl bg-[#E8F4FD] hover:bg-[#D5EBFB] dark:bg-[#102638] dark:hover:bg-[#16334a] border border-[#BBDDF7] dark:border-[#1e4a6e] text-[#1D74B8] dark:text-[#6db8f2] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                />
              </svg>
              <span>{t.footerWaBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="h-9 px-3.5 rounded-xl bg-[#e7ebe2] hover:bg-[#dce3d6] dark:bg-[#1a1e1a] dark:hover:bg-[#242a24] text-[#3c433b] dark:text-[#cbd2ca] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
              </svg>
              <span>{t.footerTopBtn}</span>
            </button>
          </div>
        </div>

        <nav
          aria-label={t.footerNavTitle}
          className="pt-5 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-xs sm:text-[13px] font-semibold text-[#4d544c] dark:text-[#b2b9b1]"
        >
          {TRUST_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-forest-700 dark:hover:text-matcha-300 transition-colors"
            >
              {t[link.key]}
            </Link>
          ))}
        </nav>

        <div className="pt-4 mt-4 border-t border-[#e8ede3] dark:border-[#1c211c] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5c635b] dark:text-[#9ca39b]">
          <span>{t.footerLeft}</span>
          <span>{t.footerRight}</span>
        </div>
      </div>
    </footer>
  );
}
