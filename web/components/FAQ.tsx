'use client';

import { useState } from 'react';
import type { Dictionary } from '@/lib/i18n';

type Props = {
  t: Dictionary;
};

export default function FAQ({ t }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section aria-labelledby="faq-title" className="mt-16 mb-6 max-w-3xl mx-auto">
      <header className="text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-matcha-300">
          {t.faqEyebrow}
        </p>
        <h2
          id="faq-title"
          className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]"
        >
          {t.faqTitle}
        </h2>
      </header>

      <div className="space-y-3 mt-8 mx-auto">
        {t.faqItems.map((item, index) => {
          const isOpen = openIndex === index;
          const answerId = `faq-answer-${index}`;

          return (
            <div
              key={item.question}
              className="rounded-2xl bg-white dark:bg-[#161a16] border border-[#e3e8de] dark:border-[#222722] shadow-[0_2px_10px_rgba(20,23,20,0.03)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] transition-all overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleItem(index)}
                aria-expanded={isOpen}
                aria-controls={answerId}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-[15px] text-[#141714] dark:text-[#f2f4f1]"
              >
                <span>{item.question}</span>
                <svg
                  className={`w-4 h-4 shrink-0 text-forest-700 dark:text-matcha-300 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div
                id={answerId}
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="text-xs sm:text-sm text-[#5c635b] dark:text-[#9ca39b] leading-relaxed px-5 pb-4 pt-0">
                    {item.answer}
                    {item.link ? (
                      <a
                        href={item.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen ? undefined : -1}
                        className="underline hover:text-forest-700 dark:hover:text-matcha-300"
                      >
                        {item.link.label}
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
