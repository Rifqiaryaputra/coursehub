'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CourseCard from './CourseCard';
import Footer from './Footer';
import Navbar from './Navbar';
import Toast from './Toast';
import { copyText } from '@/lib/clipboard';
import {
  I18N,
  TELEGRAM_CHANNEL_URL,
  translateCategory,
  translateLanguage,
  translateLevel,
  type Lang,
} from '@/lib/i18n';
import { buildCourseSlug } from '@/lib/slug';
import type { Course } from '@/lib/types';
import { FALLBACK_COURSE_IMAGE } from '@/lib/url';

const SITE_URL = 'https://coursehub.web.id';

type Props = {
  course: Course;
  relatedCourses: Course[];
};

export default function CourseDetail({ course, relatedCourses }: Props) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('id');
  const [localCourse, setLocalCourse] = useState<Course>(course);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const claimedRef = useRef(false);

  const t = I18N[lang];

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  };

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('coursehub_lang');
      if (savedLang === 'en' || savedLang === 'id') setLang(savedLang);
    } catch {}
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'id'
        ? `${course.title} — Gratis di CourseHub`
        : `${course.title} — Free on CourseHub`;
  }, [lang, course.title]);

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('coursehub_lang', nextLang);
    } catch {}
  };

  const handleBack = () => {
    let fromExternal = false;
    let hasInternalMarker = false;
    try {
      const referrer = document.referrer;
      if (referrer) {
        const refUrl = new URL(referrer);
        fromExternal = refUrl.origin !== window.location.origin;
      }
      hasInternalMarker = sessionStorage.getItem('coursehub_internal_nav') === '1';
    } catch {}

    if (window.history.length > 1 && (!fromExternal || hasInternalMarker)) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const platform = (localCourse.platform || 'udemy').toLowerCase();
  const isCoursera = platform === 'coursera';
  const accessType = localCourse.accessType || 'full_free';
  const accessLabel =
    accessType === 'full_free'
      ? t.detailFreeStatus
      : accessType === 'limited_free'
        ? t.accessLimitedFree
        : t.accessFreeTrial;
  const accessDesc =
    accessType === 'full_free' ? t.accessFullFreeDesc : t.accessLimitedFreeDesc;
  const certificateInfo =
    (lang === 'id' ? localCourse.certificateInfo?.id : localCourse.certificateInfo?.en) ||
    localCourse.certificateInfo?.en ||
    localCourse.certificateInfo?.id ||
    '';

  const localizedCategory = translateCategory(lang, localCourse.category);
  const localizedDescription =
    localCourse.description[lang] || localCourse.description.en || '';
  const localizedLanguage = translateLanguage(lang, localCourse.language);
  const localizedLevel = translateLevel(lang, localCourse.level);
  const highlightsId = localCourse.highlights.id || [];
  const highlightsEn = localCourse.highlights.en || [];
  const highlightsList =
    lang === 'id'
      ? highlightsId.length > 0
        ? highlightsId
        : highlightsEn
      : highlightsEn.length > 0
        ? highlightsEn
        : highlightsId;

  const slotsLeft = Number(localCourse.slotsLeft ?? 0);
  const soldOut = !isCoursera && slotsLeft <= 0;
  const expired = isCoursera
    ? Boolean(localCourse.isExpired)
    : Boolean(localCourse.isExpired) || slotsLeft <= 0;

  const statusText = isCoursera
    ? expired
      ? t.badgeExpired
      : accessLabel
    : soldOut
      ? t.badgeSoldOut
      : localCourse.isExpired
        ? t.badgeExpired
        : t.modalStatusSlots(slotsLeft);

  const isLowSlots = !expired && slotsLeft <= 20;
  const statusClass = expired
    ? 'bg-[#eaeee7] dark:bg-[#222722] text-[#666e65] dark:text-[#9ca39b]'
    : isLowSlots
      ? 'bg-amber-100/90 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
      : 'bg-matcha-100 dark:bg-matcha-400/15 text-forest-700 dark:text-matcha-300';
  const statusDotClass = expired
    ? 'bg-[#8c948b]'
    : isLowSlots
      ? 'bg-amber-500 animate-pulse'
      : 'bg-forest-600 dark:bg-matcha-400 animate-pulse';

  const rawStudents = String(localCourse.studentsNum ?? '').trim();
  const studentsLabel = rawStudents ? t.modalStudents(localCourse.studentsNum).trim() : '';
  const showStudentsPill =
    rawStudents !== '' &&
    !/^0+(?:[.,]0+)?(?:k|rb)?$/i.test(rawStudents) &&
    studentsLabel !== '' &&
    studentsLabel !== 'Baru dirilis' &&
    studentsLabel !== 'New release' &&
    studentsLabel !== t.detailNewRelease;

  const coursePageUrl = (() => {
    if (isCoursera) return String(localCourse.url || 'https://www.coursera.org/');
    const rawUrl = String(localCourse.url || '');
    let slug = '';
    try {
      const parsed = new URL(rawUrl);
      slug = parsed.pathname.match(/^\/course\/([^/?#]+)/i)?.[1] || '';
    } catch {
      slug = rawUrl.match(/udemy\.com\/course\/([^/?#]+)/i)?.[1] || '';
    }
    const canonical = slug
      ? `https://www.udemy.com/course/${slug}/`
      : rawUrl.split('?')[0];
    return canonical || 'https://www.udemy.com/';
  })();
  const enrollmentUrl = isCoursera
    ? coursePageUrl
    : `${coursePageUrl}?couponCode=${encodeURIComponent(localCourse.couponCode)}`;

  const claimSlot = async () => {
    let finalSlots = slotsLeft;
    let finalExpired = Boolean(localCourse.isExpired);

    if (localCourse.dbId !== null) {
      try {
        const res = await fetch(`/api/courses/${localCourse.dbId}/claim`, {
          method: 'POST',
        });
        if (res.ok) {
          const updated = await res.json();
          finalSlots = Number(updated.slots_left ?? finalSlots);
          finalExpired = Boolean(updated.is_expired);
        } else if (res.status !== 429 && finalSlots > 0) {
          finalSlots -= 1;
        }
      } catch {
        if (finalSlots > 0) finalSlots -= 1;
      }
    } else if (finalSlots > 0) {
      finalSlots -= 1;
    }

    if (finalSlots <= 0) finalExpired = true;

    setLocalCourse((prev) => ({
      ...prev,
      slotsLeft: finalSlots,
      isExpired: finalExpired,
    }));
  };

  const ensureClaimed = async () => {
    if (claimedRef.current) return;
    claimedRef.current = true;
    await claimSlot();
  };

  const markCopied = () => {
    setCopied(true);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 2200);
  };

  const handleCopyCoupon = async () => {
    if (expired) return;
    await ensureClaimed();
    await copyText(localCourse.couponCode);
    markCopied();
    showToast(t.toastCouponCopiedAgain(localCourse.couponCode));
  };

  const handleEnrollUdemy = async () => {
    if (expired) return;
    await ensureClaimed();
    await copyText(localCourse.couponCode);
    markCopied();
    showToast(t.toastCouponCopiedAgain(localCourse.couponCode));
  };

  const handleShare = async () => {
    const canonicalSlug = buildCourseSlug(localCourse.title, localCourse.id);
    const link = `${SITE_URL}/course/${canonicalSlug}`;
    await copyText(link);
    showToast(t.toastShareCourseCopied);
  };

  const copyBtnClass = expired
    ? 'shrink-0 h-9 px-3.5 rounded-xl bg-white/60 dark:bg-[#161a16]/60 text-xs font-semibold text-[#8c948b] flex items-center gap-1.5 cursor-not-allowed'
    : copied
      ? 'shrink-0 h-9 px-3.5 rounded-xl bg-forest-700 dark:bg-matcha-400 text-white dark:text-obsidian-950 shadow-sm text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all'
      : 'shrink-0 h-9 px-3.5 rounded-xl bg-white dark:bg-[#161a16] hover:bg-matcha-50 dark:hover:bg-obsidian-800 shadow-sm text-xs font-semibold text-[#141714] dark:text-[#f2f4f1] flex items-center gap-1.5 active:scale-95 transition-all';

  const disabledPrimaryBtnClass =
    'h-11 px-5 rounded-xl text-sm font-bold bg-[#dde3d7] dark:bg-[#232823] text-[#757d74] dark:text-[#848c83] cursor-not-allowed flex w-full items-center justify-center gap-2';
  const expiredUdemyBtnClass =
    'h-11 px-5 rounded-xl text-sm font-bold bg-[#f3f6f0] hover:bg-[#e7eee2] dark:bg-[#1a1f1a] dark:hover:bg-[#232a23] border border-[#d6e0ce] dark:border-[#2a332a] text-[#141714] dark:text-[#f2f4f1] flex w-full items-center justify-center gap-2 active:scale-[0.98] transition-all';
  const activePrimaryBtnClass = isCoursera
    ? 'h-11 px-5 rounded-xl text-sm font-bold bg-[#0056D2] hover:bg-[#0045a8] text-white shadow-sm flex w-full items-center justify-center gap-2 active:scale-[0.98] transition-all'
    : 'h-11 px-5 rounded-xl text-sm font-bold bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 shadow-sm flex w-full items-center justify-center gap-2 active:scale-[0.98] transition-all';

  return (
    <>
      <Navbar
        lang={lang}
        t={t}
        onLanguageChange={setLanguage}
        onResetAll={() => {
          window.location.href = '/';
        }}
        onShowToast={showToast}
      />

      <main className="relative flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 overflow-x-clip">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs sm:text-[13px] text-[#6d756c] dark:text-[#9ca39b] min-w-0">
          <button
            type="button"
            onClick={handleBack}
            aria-label={lang === 'id' ? 'Kembali' : 'Back'}
            className="inline-flex items-center gap-1 shrink-0 font-medium hover:text-forest-700 dark:hover:text-matcha-300 transition-colors"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>{t.detailBreadcrumbCatalog}</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="truncate max-w-[30%]">{localizedCategory}</span>
          <span aria-hidden="true">/</span>
          <span className="truncate font-semibold text-[#141714] dark:text-[#f2f4f1]">{localCourse.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7">
          <article className="order-1 lg:col-span-8 lg:col-start-1 lg:row-start-1 min-w-0 bg-white dark:bg-[#161a16] rounded-3xl overflow-hidden shadow-[0_4px_24px_rgba(20,23,20,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e6ece0] dark:border-[#242a24]">
              <div className="relative aspect-[16/9] bg-[#1a2219] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={localCourse.image}
                  alt={localCourse.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

                <div className="absolute top-3.5 left-4 right-4 flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 dark:bg-[#161a16]/95 text-[#141714] dark:text-[#f2f4f1] shadow-sm">
                    {localizedCategory}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
                      expired
                        ? 'bg-[#2e342d] text-[#d0d6cf]'
                        : isCoursera
                          ? accessType === 'full_free'
                            ? 'bg-matcha-400 text-obsidian-950'
                            : 'bg-sky-500 text-white'
                          : 'bg-matcha-400 text-obsidian-950'
                    }`}
                  >
                    {isCoursera
                      ? accessLabel
                      : expired
                        ? soldOut
                          ? t.badgeSoldOut
                          : t.badgeExpired
                        : t.detailFreeStatus}
                  </span>
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-matcha-300" />
                    {t.detailNewRelease}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-sm">
                    <svg className="w-3.5 h-3.5 text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {t.modalLifetime}
                  </span>
                  {showStudentsPill ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-sm">
                      <svg className="w-3.5 h-3.5 text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {studentsLabel}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="p-5 sm:p-7">
                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-tight text-[#141714] dark:text-[#f2f4f1] break-words">
                  {localCourse.title}
                </h1>

                <div className="mt-4 flex items-center justify-between gap-2.5 flex-wrap">
                  <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1e231e] max-w-full">
                    <svg className="w-4 h-4 mt-0.5 shrink-0 text-forest-700 dark:text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <div className="min-w-0 flex-1 text-xs sm:text-[13px] leading-snug">
                      <span className="text-[#666e65] dark:text-[#9ca39b] font-medium mr-1">
                        {isCoursera ? t.modalProviderLabel : t.modalInstructorLabel}
                      </span>
                      <span className="font-semibold text-[#141714] dark:text-[#f2f4f1] break-words">
                        {isCoursera
                          ? localCourse.provider || localCourse.instructor || 'Coursera'
                          : localCourse.instructor || 'Udemy'}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-[#7c847b] dark:text-[#9ca39b]">
                    Platform:{' '}
                    <span className={isCoursera ? 'text-[#0056D2] dark:text-sky-400' : 'text-[#8a2fd0] dark:text-[#c58fff]'}>
                      {isCoursera ? t.platformCoursera : t.platformUdemy}
                    </span>
                  </span>
                </div>

                <p className="mt-4 text-sm sm:text-[15px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed whitespace-pre-line">
                  {localizedDescription}
                </p>

                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="text-center py-3 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
                    <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelRating}</span>
                    <span className="text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                      {Number(localCourse.rating) > 0
                        ? `★ ${Number(localCourse.rating).toFixed(2)}`
                        : t.modalNoRating}
                    </span>
                  </div>
                  <div className="text-center py-3 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
                    <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelDuration}</span>
                    <span className="text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">
                      {Number(localCourse.duration) > 0 ? t.modalDuration(localCourse.duration) : '—'}
                    </span>
                  </div>
                  <div className="text-center py-3 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
                    <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelLanguage}</span>
                    <span className="text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">{localizedLanguage}</span>
                  </div>
                  <div className="text-center py-3 px-2 rounded-xl bg-[#f3f6ef] dark:bg-[#1d221d]">
                    <span className="block text-[11px] text-[#7c847b] dark:text-[#848c83] mb-0.5">{t.modalLabelLevel}</span>
                    <span className="text-sm font-bold text-[#141714] dark:text-[#f2f4f1]">{localizedLevel}</span>
                  </div>
                </div>
              </div>
          </article>

          <aside className="contents lg:block lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-2 min-w-0">
            <div className="contents lg:block lg:sticky lg:top-24 lg:space-y-4">
              <section className="order-2 bg-white dark:bg-[#161a16] rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(20,23,20,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e6ece0] dark:border-[#242a24]">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
                    {t.detailClaimTitle}
                  </h2>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${statusClass}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                    {statusText}
                  </span>
                </div>

                {isCoursera ? (
                  <div
                    className={`mb-4 p-3.5 rounded-2xl border ${
                      accessType === 'full_free'
                        ? 'bg-matcha-50 dark:bg-matcha-400/10 border-matcha-200 dark:border-matcha-400/20'
                        : 'bg-sky-50/80 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/20'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        accessType === 'full_free'
                          ? 'bg-matcha-400 text-obsidian-950'
                          : 'bg-sky-500 text-white'
                      }`}
                    >
                      {accessLabel}
                    </span>
                    <p className="mt-2 text-xs sm:text-[13px] text-[#2c322c] dark:text-[#d8ddd6] leading-relaxed">
                      {accessDesc}
                    </p>
                    {certificateInfo ? (
                      <div className="mt-2.5 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-start gap-2 text-[11.5px] text-[#556153] dark:text-[#a8b5a6] leading-snug">
                        <svg className="w-4 h-4 shrink-0 mt-0.5 text-forest-600 dark:text-matcha-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622C17.176 19.29 21 14.591 21 9c0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <p>
                          <span className="font-semibold">{t.detailCertificateLabel}</span> {certificateInfo}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <>
                    <div
                      className={`mb-4 p-3.5 rounded-2xl flex items-center justify-between gap-3 ${
                        expired
                          ? 'bg-[#f3f6f0] dark:bg-[#1a1f1a] opacity-70'
                          : 'bg-matcha-100/85 dark:bg-matcha-400/15'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-[#556153] dark:text-[#a8b5a6]">
                          {t.modalCouponLabel}
                        </span>
                        <span className="block font-mono text-[15px] font-bold tracking-wider text-forest-800 dark:text-matcha-300 truncate">
                          {localCourse.couponCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={expired}
                        onClick={handleCopyCoupon}
                        className={copyBtnClass}
                      >
                        {copied && !expired ? (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5 text-forest-700 dark:text-matcha-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        )}
                        <span>{copied && !expired ? t.detailCopiedBtn : t.detailCopyBtn}</span>
                      </button>
                    </div>
                    {expired ? (
                      <p className="mb-4 -mt-1 text-[11.5px] text-[#6d756c] dark:text-[#9ca39b] leading-snug">
                        {t.detailCouponExpiredNote}
                      </p>
                    ) : null}
                  </>
                )}

                {isCoursera ? (
                  <a
                    href={expired ? '#' : localCourse.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={expired}
                    onClick={(e) => {
                      if (expired) e.preventDefault();
                    }}
                    className={expired ? disabledPrimaryBtnClass : activePrimaryBtnClass}
                  >
                    <span>{t.detailOpenCoursera}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                ) : expired ? (
                  <a
                    href={coursePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={expiredUdemyBtnClass}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span>{t.detailViewUdemyExpired}</span>
                  </a>
                ) : (
                  <a
                    href={enrollmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void handleEnrollUdemy();
                    }}
                    className={activePrimaryBtnClass}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span>{t.detailCopyOpenUdemy}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleShare}
                  className="mt-2.5 w-full h-11 px-4 rounded-xl text-sm font-semibold bg-[#f3f6ef] dark:bg-[#1d221d] hover:bg-[#e8ede3] dark:hover:bg-obsidian-800 text-[#2c322c] dark:text-[#d8ddd6] flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  <span>{t.detailShareCourse}</span>
                </button>

                <p className="mt-3.5 flex items-start gap-2 text-[11.5px] text-[#6d756c] dark:text-[#9ca39b] leading-snug">
                  <svg className="w-4 h-4 shrink-0 mt-0.5 text-forest-600 dark:text-matcha-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{t.detailPriceNote}</span>
                </p>
              </section>

              <section className="order-4 rounded-3xl p-5 sm:p-6 bg-[#E8F4FD] dark:bg-[#102638] border border-[#BBDDF7] dark:border-[#1e4a6e]">
                <div className="flex items-center gap-2 text-[#1D74B8] dark:text-[#6db8f2]">
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                  <h2 className="text-base font-extrabold tracking-tight">{t.detailTelegramTitle}</h2>
                </div>
                <p className="mt-2 text-xs sm:text-[13px] text-[#37698c] dark:text-[#9fc7e6] leading-relaxed">
                  {t.detailTelegramDesc}
                </p>
                <a
                  href={TELEGRAM_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 h-10 px-4 rounded-xl bg-[#1D74B8] hover:bg-[#16609c] dark:bg-[#2b8bd4] dark:hover:bg-[#2378bb] text-white text-sm font-bold inline-flex w-full items-center justify-center gap-2 transition-colors"
                >
                  <span>{t.detailTelegramBtn}</span>
                </a>
              </section>
            </div>
          </aside>

          <section className="order-3 lg:col-span-8 lg:col-start-1 lg:row-start-2 min-w-0 bg-white dark:bg-[#161a16] rounded-3xl p-5 sm:p-7 shadow-[0_4px_24px_rgba(20,23,20,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e6ece0] dark:border-[#242a24]">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1] mb-4">
              {t.modalHighlightsTitle}
            </h2>
            {highlightsList.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-[13px] sm:text-sm text-[#2c322c] dark:text-[#d8ddd6]">
                {highlightsList.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-matcha-50/70 dark:bg-matcha-400/5">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-matcha-400/90 text-obsidian-950 flex items-center justify-center shrink-0">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#5c635b] dark:text-[#9ca39b]">{t.modalNoRating}</p>
            )}
          </section>
        </div>

        <section className="mt-12">
          <div className="flex items-end justify-between gap-3 mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
              {t.detailRelatedTitle(localizedCategory)}
            </h2>
            <Link
              href="/"
              className="shrink-0 text-xs sm:text-sm font-semibold text-forest-700 dark:text-matcha-300 hover:underline"
            >
              {t.detailViewAll}
            </Link>
          </div>

          {relatedCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {relatedCourses.slice(0, 3).map((relatedCourse, idx) => (
                <CourseCard
                  key={relatedCourse.id}
                  course={relatedCourse}
                  lang={lang}
                  t={t}
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5c635b] dark:text-[#9ca39b]">{t.emptyTitle}</p>
          )}
        </section>
      </main>

      <Footer t={t} />
      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
