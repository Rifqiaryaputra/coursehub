'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Footer from './Footer';
import Navbar from './Navbar';
import { I18N, type Lang } from '@/lib/i18n';
import { TRUST_CONTENT, type TrustLink, type TrustPageKey } from '@/lib/trustContent';

type Props = {
  pageKey: TrustPageKey;
};

function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href);
}

function ContentLink({ link }: { link: TrustLink }) {
  const className =
    'font-semibold text-forest-700 dark:text-matcha-300 underline decoration-matcha-400/60 underline-offset-4 hover:text-forest-800 dark:hover:text-matcha-200 break-words transition-colors';

  if (isExternalHref(link.href)) {
    return (
      <a
        href={link.href}
        target={link.external ? '_blank' : undefined}
        rel={link.external ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {link.label}
      </a>
    );
  }

  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

export default function TrustPage({ pageKey }: Props) {
  const [lang, setLang] = useState<Lang>('id');
  const t = I18N[lang];
  const content = TRUST_CONTENT[lang][pageKey];

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('coursehub_lang');
      if (savedLang === 'en' || savedLang === 'id') setLang(savedLang);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${content.title} | CourseHub`;
  }, [lang, content.title]);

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

      <main className="relative flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 overflow-x-clip">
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
            <span>{t.detailBreadcrumbCatalog}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-semibold text-[#141714] dark:text-[#f2f4f1]">{content.title}</span>
        </nav>

        <article className="bg-white dark:bg-[#161a16] rounded-3xl p-5 sm:p-8 lg:p-10 shadow-[0_4px_24px_rgba(20,23,20,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e6ece0] dark:border-[#242a24]">
          <header className="pb-6 border-b border-[#e8ede3] dark:border-[#1c211c]">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-matcha-300">
              {content.eyebrow}
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#141714] dark:text-[#f2f4f1]">
              {content.title}
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
              {content.intro}
            </p>
          </header>

          <div className="divide-y divide-[#e8ede3] dark:divide-[#1c211c]">
            {content.sections.map((section) => (
              <section key={section.heading} className="py-6 first:pt-7 last:pb-0">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
                  {section.heading}
                </h2>

                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-[13.5px] sm:text-[15px] text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets ? (
                  <ul className="mt-4 space-y-2.5">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-[13.5px] sm:text-[15px] text-[#4d544c] dark:text-[#b8bfb6] leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[7px] w-1.5 h-1.5 rounded-full bg-matcha-500 dark:bg-matcha-400 shrink-0"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {section.links && section.links.length > 0 ? (
                  <div className="mt-4 flex flex-col items-start gap-2.5">
                    {section.links.map((link) => (
                      <div
                        key={`${link.href}-${link.label}`}
                        className="w-full sm:w-auto rounded-xl bg-matcha-50 dark:bg-matcha-400/10 border border-matcha-200/80 dark:border-matcha-400/20 px-4 py-3 text-[13px] sm:text-sm leading-relaxed"
                      >
                        <ContentLink link={link} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer t={t} />
    </>
  );
}
