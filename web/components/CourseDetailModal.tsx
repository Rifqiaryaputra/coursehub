'use client';

import { useRef, useState } from 'react';
import type { Dictionary, Lang } from '@/lib/i18n';
import { translateCategory, translateLanguage, translateLevel } from '@/lib/i18n';
import type { Course } from '@/lib/types';
import { FALLBACK_COURSE_IMAGE } from '@/lib/url';

type Props = {
  course: Course;
  lang: Lang;
  t: Dictionary;
  copied: boolean;
  onClose: () => void;
  onCopyCoupon: () => void;
  onShare: () => void;
  onLockedEnroll: () => void;
};

export default function CourseDetailModal({
  course,
  lang,
  t,
  copied,
  onClose,
  onCopyCoupon,
  onShare,
  onLockedEnroll,
}: Props) {
  const [highlightCoupon, setHighlightCoupon] = useState(false);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const platform = (course.platform || 'udemy').toLowerCase();
  const isCoursera = platform === 'coursera';
  const accessType = course.accessType || 'full_free';
  const accessLabel =
    accessType === 'full_free'
      ? t.accessFullFree
      : accessType === 'limited_free'
        ? t.accessLimitedFree
        : t.accessFreeTrial;
  const accessDesc =
    accessType === 'full_free' ? t.accessFullFreeDesc : t.accessLimitedFreeDesc;
  const certificateInfo =
    (lang === 'id' ? course.certificateInfo?.id : course.certificateInfo?.en) ||
    course.certificateInfo?.en ||
    course.certificateInfo?.id ||
    '';

  const localizedHighlights = course.highlights[lang] || [];
  const highlightsList = localizedHighlights.length > 0 ? localizedHighlights : course.highlights.en || [];

  const handleLockedEnroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onLockedEnroll();
    setHighlightCoupon(true);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightCoupon(false), 900);
  };

  const enrollmentUrl = (() => {
    if (isCoursera) return course.url;
    const rawUrl = String(course.url || '');
    let slug = '';
    try {
      const parsed = new URL(rawUrl);
      slug = parsed.pathname.match(/^\/course\/([^/?#]+)/i)?.[1] || '';
    } catch {
      slug = rawUrl.match(/udemy\.com\/course\/([^/?#]+)/i)?.[1] || '';
    }
    const canonical = slug ? `https://www.udemy.com/course/${slug}/` : rawUrl.split('?')[0];
    return `${canonical}?couponCode=${encodeURIComponent(course.couponCode)}`;
  })();

  const expired = isCoursera
    ? Boolean(course.isExpired)
    : Boolean(course.isExpired) || Number(course.slotsLeft ?? 0) <= 0;
  const soldOut = !isCoursera && course.slotsLeft === 0;
  const isLow = course.slotsLeft <= 20;
  const slotColor = isLow
    ? 'bg-amber-100/90 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
    : 'bg-matcha-100 dark:bg-matcha-400/15 text-forest-700 dark:text-matcha-300';
  const dotColor = isLow ? 'bg-amber-500 animate-pulse' : 'bg-forest-600 dark:bg-matcha-400 animate-pulse';

  const copyBtnClass = expired
    ? 'shrink-0 h-9 px-3.5 rounded-xl bg-white/60 dark:bg-[#161a16]/60 text-xs font-semibold text-[#8c948b] flex items-center gap-1.5 cursor-not-allowed'
    : copied
      ? 'shrink-0 h-9 px-3.5 rounded-xl bg-forest-700 dark:bg-matcha-400 text-white dark:text-obsidian-950 shadow-sm text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all'
      : 'shrink-0 h-9 px-3.5 rounded-xl bg-white dark:bg-[#161a16] hover:bg-matcha-50 dark:hover:bg-obsidian-800 shadow-sm text-xs font-semibold text-[#141714] dark:text-[#f2f4f1] flex items-center gap-1.5 active:scale-95 transition-all';

  return (
    <div
      id="courseModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200"
    >
      <div
        key={course.id}
        id="modalCard"
        role="dialog"
        aria-modal="true"
        aria-label={course.title}
        className="animate-modal-in bg-white dark:bg-[#161a16] rounded-2xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.35)]"
      >
        <div className="relative h-36 sm:h-48 w-full shrink-0 bg-[#141714] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={course.image}
            alt={course.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_COURSE_IMAGE;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25" />

          <div className="absolute top-3.5 left-4 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 dark:bg-[#161a16]/95 text-[#141714] dark:text-[#f2f4f1] shadow-sm">
              {translateCategory(lang, course.category)}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
                isCoursera
                  ? accessType === 'full_free'
                    ? 'bg-matcha-400 text-obsidian-950'
                    : 'bg-sky-500 text-white'
                  : expired
                    ? 'bg-[#2e342d] text-[#d0d6cf]'
                    : 'bg-matcha-400 text-obsidian-950'
              }`}
            >
              {isCoursera ? accessLabel : expired ? (soldOut ? t.badgeSoldOut : t.badgeExpired) : t.modalPromoFree}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'id' ? 'Tutup modal' : 'Close modal'}
            className="group/close absolute top-3.5 right-4 w-8 h-8 rounded-full bg-black/50 hover:bg-red-500/85 text-white backdrop-blur-sm flex items-center justify-center active:scale-90 transition-all duration-200"
          >
            <svg className="w-4 h-4 group-hover/close:rotate-90 transition-transform duration-200" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-[11px] text-white/90 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span>{t.modalStudents(course.studentsNum)}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-matcha-300">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{isCoursera ? t.modalCourseraAudit : t.modalLifetime}</span>
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4">
          <div>
            <h2 className="text-lg sm:text-[19px] font-bold leading-snug text-[#141714] dark:text-[#f2f4f1] break-words">
              {course.title}
            </h2>

            <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1e231e] max-w-full">
                <svg className="w-3.5 h-3.5 mt-0.5 shrink-0 text-forest-700 dark:text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <div className="min-w-0 flex-1 text-xs leading-snug">
                  <span className="text-[#666e65] dark:text-[#9ca39b] font-medium mr-1">
                    {isCoursera ? t.modalProviderLabel : t.modalInstructorLabel}
                  </span>
                  <span className="font-semibold text-[#141714] dark:text-[#f2f4f1] break-words">
                    {isCoursera
                      ? course.provider || course.instructor || 'Coursera'
                      : course.instructor || 'Udemy'}
                  </span>
                </div>
              </div>

              <span className="text-xs font-medium text-[#7c847b] dark:text-[#848c83]">
                Platform: {isCoursera ? t.platformCoursera : t.platformUdemy}
              </span>
            </div>

            <p className="mt-2.5 text-xs sm:text-sm text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
              {course.description[lang] || course.description.en || ''}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="text-center py-2.5 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
              <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelRating}</span>
              <span className="text-xs sm:text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                {Number(course.rating) > 0 ? `★ ${Number(course.rating).toFixed(2)}` : t.modalNoRating}
              </span>
            </div>
            <div className="text-center py-2.5 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
              <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelDuration}</span>
              <span className="text-xs sm:text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                {Number(course.duration) > 0 ? t.modalDuration(course.duration) : '—'}
              </span>
            </div>
            <div className="text-center py-2.5 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
              <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelLanguage}</span>
              <span className="text-xs sm:text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                {translateLanguage(lang, course.language)}
              </span>
            </div>
            <div className="text-center py-2.5 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
              <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelLevel}</span>
              <span className="text-xs sm:text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                {translateLevel(lang, course.level)}
              </span>
            </div>
          </div>

          {highlightsList.length > 0 ? (
            <div className="p-3.5 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6d756c] dark:text-[#8c948b] mb-2.5">
                {t.modalHighlightsTitle}
              </h3>
              <ul className="space-y-2 text-xs sm:text-[13px] text-[#2c322c] dark:text-[#d8ddd6]">
                {highlightsList.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-forest-600 dark:text-matcha-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {isCoursera ? (
            <div
              className={`p-3.5 rounded-xl border ${
                accessType === 'full_free'
                  ? 'bg-matcha-50 dark:bg-matcha-400/10 border-matcha-200 dark:border-matcha-400/20'
                  : 'bg-sky-50/80 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/20'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    accessType === 'full_free'
                      ? 'bg-matcha-400 text-obsidian-950'
                      : 'bg-sky-500 text-white'
                  }`}
                >
                  {accessLabel}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#2c322c] dark:text-[#d8ddd6] leading-relaxed">
                {accessDesc}
              </p>
              {certificateInfo ? (
                <div className="mt-2.5 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-start gap-2 text-[11.5px] text-[#556153] dark:text-[#a8b5a6] leading-snug">
                  <svg className="w-4 h-4 shrink-0 mt-0.5 text-forest-600 dark:text-matcha-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622C17.176 19.29 21 14.591 21 9c0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <p>
                    <span className="font-semibold">{t.modalCertificateLabel}</span> {certificateInfo}
                  </p>
                </div>
              ) : null}
            </div>
          ) : (
            <div
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-matcha-100/85 dark:bg-matcha-400/15 transition-all ${
                highlightCoupon ? 'ring-2 ring-matcha-500' : ''
              }`}
            >
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold text-[#556153] dark:text-[#a8b5a6]">
                  {t.modalCouponLabel}
                </span>
                <span className="font-mono text-sm sm:text-[15px] font-bold tracking-wider text-forest-800 dark:text-matcha-300">
                  {course.couponCode}
                </span>
              </div>

              <button
                type="button"
                disabled={expired}
                onClick={onCopyCoupon}
                className={copyBtnClass}
              >
                {copied && !expired ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5 text-forest-700 dark:text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                )}
                <span>{copied && !expired ? t.modalCopiedBtn : t.modalCopyBtn}</span>
              </button>
            </div>
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 bg-[#f5f8f2] dark:bg-[#121512] border-t border-[#e6ece0] dark:border-[#1e231e] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 shrink-0">
          {isCoursera ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap w-fit shrink-0 ${
                accessType === 'full_free'
                  ? 'bg-matcha-100 dark:bg-matcha-400/15 text-forest-700 dark:text-matcha-300'
                  : 'bg-sky-100 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  accessType === 'full_free'
                    ? 'bg-forest-600 dark:bg-matcha-400'
                    : 'bg-sky-500'
                }`}
              />
              {accessLabel}
            </span>
          ) : expired ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#eaeee7] dark:bg-[#222722] text-[#666e65] dark:text-[#9ca39b] whitespace-nowrap w-fit shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8c948b]" /> {soldOut ? t.badgeSoldOut : t.badgeExpired}
            </span>
          ) : (
            <span
              key={course.slotsLeft}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold animate-slot-bump whitespace-nowrap w-fit shrink-0 ${slotColor}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} /> {t.modalStatusSlots(course.slotsLeft)}
            </span>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onShare}
              title={t.modalShareTitle}
              aria-label={t.modalShareTitle}
              className="h-10 w-10 rounded-xl bg-white dark:bg-[#1d221d] hover:bg-[#e8ede3] dark:hover:bg-obsidian-800 shadow-sm text-[#4d544c] dark:text-[#b2b9b1] flex items-center justify-center active:scale-95 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
            </button>

            {isCoursera ? (
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold bg-[#0056D2] hover:bg-[#0045a8] text-white shadow-sm flex flex-1 sm:flex-none items-center justify-center gap-1.5 active:scale-95 transition-all whitespace-nowrap"
              >
                <span>{t.modalOpenCoursera}</span>
              </a>
            ) : expired ? (
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2a3029] hover:bg-[#353d34] text-white flex flex-1 sm:flex-none items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <span>{t.modalViewUdemy}</span>
              </a>
            ) : copied ? (
              <a
                href={enrollmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 shadow-sm flex flex-1 sm:flex-none items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
                <span>{t.modalEnrollFree}</span>
              </a>
            ) : (
              <a
                href="#"
                onClick={handleLockedEnroll}
                className="h-10 px-4 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold bg-[#dde3d7] dark:bg-[#232823] text-[#757d74] dark:text-[#848c83] cursor-not-allowed flex flex-1 sm:flex-none items-center justify-center gap-1.5 transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <span>{t.modalEnrollLocked}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
