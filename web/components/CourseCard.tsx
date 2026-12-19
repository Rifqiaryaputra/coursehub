'use client';

import Link from 'next/link';
import type { Dictionary, Lang } from '@/lib/i18n';
import { translateCategory, translateLanguage } from '@/lib/i18n';
import { buildCourseSlug } from '@/lib/slug';
import type { Course } from '@/lib/types';
import { FALLBACK_COURSE_IMAGE } from '@/lib/url';

type Props = {
  course: Course;
  lang: Lang;
  t: Dictionary;
  index: number;
};

export default function CourseCard({ course, lang, t, index }: Props) {
  const localizedCat = translateCategory(lang, course.category);
  const localizedDesc = course.description[lang] || course.description.en || '';
  const localizedLang = translateLanguage(lang, course.language);
  const staggerDelay = Math.min(index * 45, 360);
  const platform = (course.platform || 'udemy').toLowerCase();
  const isCoursera = platform === 'coursera';
  const expired = isCoursera
    ? Boolean(course.isExpired)
    : Boolean(course.isExpired) || Number(course.slotsLeft ?? 0) <= 0;
  const footerName = isCoursera
    ? course.provider || course.instructor || 'Coursera'
    : course.instructor || 'Udemy';

  return (
    <Link
      href={`/course/${buildCourseSlug(course.title, course.id)}`}
      onClick={() => {
        try {
          sessionStorage.setItem('coursehub_internal_nav', '1');
        } catch {}
      }}
      style={{ animationDelay: `${staggerDelay}ms` }}
      className="animate-card-in group relative cursor-pointer bg-white dark:bg-[#161a16] rounded-2xl shadow-[0_2px_14px_rgba(20,23,20,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_14px_32px_rgba(20,23,20,0.09)] dark:hover:shadow-[0_14px_34px_rgba(0,0,0,0.55)] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col focus:outline-none focus:ring-2 focus:ring-matcha-400/70"
    >
      <div className="relative aspect-[16/9] bg-[#1a2219] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.image}
          alt={course.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_COURSE_IMAGE;
          }}
          className={`w-full h-full object-cover ${
            expired ? '' : 'group-hover:scale-[1.03]'
          } transition-transform duration-300`}
        />

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-white/95 dark:bg-[#161a16]/95 text-[#141714] dark:text-[#f2f4f1] shadow-sm">
            {localizedCat}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold shadow-sm ${
              isCoursera ? 'bg-[#0056D2] text-white' : 'bg-[#A435F0] text-white'
            }`}
          >
            {isCoursera ? t.platformCoursera : t.platformUdemy}
          </span>
        </div>

        {course.isNew && !expired ? (
          <div className="absolute top-3 -right-8 rotate-45 w-28 text-center py-0.5 text-[10px] font-extrabold tracking-wider uppercase shadow-sm z-10 bg-forest-600 text-white dark:bg-matcha-400 dark:text-obsidian-950">
            {t.badgeNew}
          </div>
        ) : null}
      </div>

      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <h3 className="text-sm font-bold leading-snug text-[#141714] dark:text-[#f2f4f1] group-hover:text-forest-700 dark:group-hover:text-matcha-300 transition-colors line-clamp-2 mb-1.5">
          {course.title}
        </h3>
        <p className="text-xs text-[#5c635b] dark:text-[#9ca39b] leading-relaxed line-clamp-2 mb-3 flex-1">
          {localizedDesc}
        </p>

        <div className="flex items-center justify-between gap-2 pt-2.5 text-[11.5px]">
          <div className="flex items-center gap-1.5 min-w-0 text-[#666e65] dark:text-[#9ca39b]">
            <svg className="w-3.5 h-3.5 shrink-0 text-[#8c948b]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="truncate">
              {footerName} · {localizedLang}
            </span>
          </div>
          {Number(course.rating) > 0 ? (
            <div className="shrink-0 flex items-center gap-1 font-bold text-[#141714] dark:text-[#f2f4f1]">
              <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {Number(course.rating).toFixed(2)}
            </div>
          ) : (
            <div
              className="shrink-0 flex items-center gap-1"
              title={t.modalNoRatingTitle}
            >
              <svg className="w-3.5 h-3.5 text-[#c2c8c0] dark:text-[#454d44] fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-[#8c948b] dark:text-[#6d756c] font-medium">—</span>
            </div>
          )}
        </div>
      </div>

      {expired ? (
        <div className="absolute inset-0 z-10 bg-[#495148]/55 dark:bg-[#0c0e0c]/70 backdrop-blur-[1.5px] flex items-center justify-center pointer-events-none">
          <span className="text-white text-lg sm:text-xl font-extrabold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            {course.platform === 'udemy' && course.slotsLeft === 0 ? t.badgeSoldOut : t.badgeExpired}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
