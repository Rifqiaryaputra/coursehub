'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CourseCard from './CourseCard';
import CourseHubMascot from './CourseHubMascot';
import FAQ from './FAQ';
import Footer from './Footer';
import Guide from './Guide';
import Navbar from './Navbar';
import Toast from './Toast';
import { CATEGORIES, I18N, translateCategory, type Lang } from '@/lib/i18n';
import { mapDbCourse } from '@/lib/mappers';
import type { Course, CourseRow } from '@/lib/types';

const PER_PAGE = 16;

type PageItem = number | 'ellipsis';

/**
 * Ringkas nomor halaman: 1 ... 4 [5] 6 ... 20
 * Jika total <= 5, tampilkan semua nomor tanpa elipsis.
 */
function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = Array.from(pages)
    .filter((pageNum) => pageNum >= 1 && pageNum <= total)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  sorted.forEach((pageNum, idx) => {
    if (idx > 0 && pageNum - sorted[idx - 1] > 1) items.push('ellipsis');
    items.push(pageNum);
  });
  return items;
}

function categoryToSlug(category: string): string {
  if (category === 'All') return '';
  return category
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function slugToCategory(raw: string | null): string {
  if (!raw) return 'All';
  const value = raw.trim().toLowerCase();
  const bySlug = CATEGORIES.find(
    (cat) => cat !== 'All' && categoryToSlug(cat) === value
  );
  if (bySlug) return bySlug;
  const byName = CATEGORIES.find((cat) => cat.toLowerCase() === value);
  return byName || 'All';
}

function parsePageParam(raw: string | null): number {
  if (!raw) return 1;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : 1;
}

function parsePlatformParam(raw: string | null): 'all' | 'udemy' | 'coursera' {
  return raw === 'udemy' || raw === 'coursera' ? raw : 'all';
}

type Props = {
  initialCourses: Course[];
};

export default function CourseCatalog({ initialCourses }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [lang, setLang] = useState<Lang>('id');
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [platformFilter, setPlatformFilter] = useState<'all' | 'udemy' | 'coursera'>(() =>
    parsePlatformParam(searchParams.get('platform'))
  );
  const [platformOpen, setPlatformOpen] = useState(false);
  const [category, setCategory] = useState<string>(() =>
    slugToCategory(searchParams.get('category'))
  );
  const [page, setPage] = useState(() => parsePageParam(searchParams.get('page')));
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const [categoryScroll, setCategoryScroll] = useState({ left: false, right: false });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const platformMenuRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSyncedUrlRef = useRef(false);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hasSyncedUrlRef.current) {
      hasSyncedUrlRef.current = true;
      return;
    }

    const params = new URLSearchParams();
    if (page > 1) params.set('page', String(page));
    if (category !== 'All') params.set('category', categoryToSlug(category));
    if (platformFilter !== 'all') params.set('platform', platformFilter);
    const query = search.trim();
    if (query) params.set('q', query);
    const queryString = params.toString();
    router.replace(queryString ? `/?${queryString}` : '/', { scroll: false });
  }, [search, category, platformFilter, page, router]);

  useEffect(() => {
    const el = categoryScrollRef.current;
    if (!el) return;

    const updateScrollHints = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      const left = el.scrollLeft > 4;
      const right = maxScroll > 4 && el.scrollLeft < maxScroll - 4;
      setCategoryScroll((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };

    updateScrollHints();
    el.addEventListener('scroll', updateScrollHints, { passive: true });
    window.addEventListener('resize', updateScrollHints);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateScrollHints);
      resizeObserver.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', updateScrollHints);
      window.removeEventListener('resize', updateScrollHints);
      resizeObserver?.disconnect();
    };
  }, [lang]);

  useEffect(() => {
    if (!platformOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!platformMenuRef.current?.contains(e.target as Node)) {
        setPlatformOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlatformOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [platformOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      if (platformFilter !== 'all' && (course.platform || 'udemy').toLowerCase() !== platformFilter) {
        return false;
      }
      if (category !== 'All' && course.category !== category) return false;
      if (q) {
        const inTitle = course.title.toLowerCase().includes(q);
        const inInstructor = course.instructor.toLowerCase().includes(q);
        const inProvider = (course.provider || '').toLowerCase().includes(q);
        const inDescId = (course.description.id || '').toLowerCase().includes(q);
        const inDescEn = (course.description.en || '').toLowerCase().includes(q);
        if (!inTitle && !inInstructor && !inProvider && !inDescId && !inDescEn) return false;
      }
      return true;
    });
  }, [courses, search, category, platformFilter]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PER_PAGE;
  const pageItems = filtered.slice(startIdx, startIdx + PER_PAGE);
  const isEmpty = !loading && totalItems === 0;

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('coursehub_lang', nextLang);
    } catch {}
  };

  const clearSearchInput = () => {
    setSearch('');
    setPage(1);
    searchInputRef.current?.focus();
  };

  const selectCategory = (cat: string) => {
    setCategory(cat);
    setPage(1);
  };

  const resetAllFilters = () => {
    setSearch('');
    setPlatformFilter('all');
    setPlatformOpen(false);
    setCategory('All');
    setPage(1);
  };

  const goToPage = (pageNum: number) => {
    setPage(pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reloadCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/courses', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Backend API tidak tersedia');
      }
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error('Format data tidak valid');
      setCourses((rows as CourseRow[]).map((row, index) => mapDbCourse(row, index)));
      setPage(1);
    } catch {
      showToast(t.toastApiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar
        lang={lang}
        t={t}
        onLanguageChange={setLanguage}
        onResetAll={resetAllFilters}
        onShowToast={showToast}
      />

      <main className="relative flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 overflow-x-clip">
        <section className="text-center max-w-3xl mx-auto mb-8">
          <h1 className="animate-fade-up text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#141714] dark:text-[#f2f4f1]">
            {t.heroLead}{' '}
            <span className="relative inline-block text-forest-600 dark:text-matcha-400">
              {t.heroAccent}
              <svg
                aria-hidden="true"
                className="w-full h-2.5 -mt-1 text-matcha-400/80 dark:text-matcha-400/50"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path d="M2 9.5C55 3.5 145 2.5 198 8.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p
            style={{ animationDelay: '80ms' }}
            className="animate-fade-up mt-3.5 max-w-2xl mx-auto text-sm sm:text-base text-[#5c635b] dark:text-[#9ca39b] leading-relaxed text-balance"
          >
            {t.heroSubtitle}
          </p>
        </section>

        <section style={{ animationDelay: '140ms' }} className="animate-fade-up relative z-10 mb-7 space-y-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-1.5 h-12 pl-4 pr-1.5 rounded-2xl bg-white dark:bg-[#161a16] border border-[#e3e9dd] dark:border-[#242a24] shadow-[0_3px_16px_rgba(20,23,20,0.05)] focus-within:ring-2 focus-within:ring-matcha-400/70">
              <svg
                className="w-4 h-4 shrink-0 text-[#848c83]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={searchInputRef}
                id="searchInput"
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.searchPlaceholder}
                className="flex-1 min-w-0 h-full bg-transparent text-sm text-[#141714] dark:text-[#f2f4f1] placeholder-[#848c83] focus:outline-none"
              />
              <button
                type="button"
                onClick={clearSearchInput}
                aria-label={t.clearSearchTitle}
                title={t.clearSearchTitle}
                className={`group/clear shrink-0 w-7 h-7 rounded-full bg-[#eef2e9] dark:bg-[#232823] hover:bg-red-50 dark:hover:bg-red-500/15 text-[#5c635b] dark:text-[#b2b9b1] hover:text-red-600 dark:hover:text-red-400 items-center justify-center active:scale-90 transition-all duration-200 ${
                  search.length > 0 ? 'flex' : 'hidden'
                }`}
              >
                <svg className="w-3.5 h-3.5 group-hover/clear:rotate-90 transition-transform duration-200" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <span aria-hidden="true" className="w-px h-6 bg-[#e3e9dd] dark:bg-[#242a24] shrink-0" />

              <div ref={platformMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setPlatformOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={platformOpen}
                  title={t.platformFilterTitle}
                  className="h-9 min-w-[104px] sm:min-w-[132px] px-2.5 rounded-xl text-xs font-semibold text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#f1f5ec] dark:hover:bg-[#1e231e] flex items-center justify-between gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>
                    {platformFilter === 'all'
                      ? t.allPlatforms
                      : platformFilter === 'udemy'
                        ? t.platformUdemy
                        : t.platformCoursera}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${platformOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {platformOpen ? (
                  <div
                    role="listbox"
                    aria-label={t.platformFilterTitle}
                    className="absolute right-0 top-[calc(100%+8px)] z-40 w-44 py-1 rounded-xl bg-white dark:bg-[#161a16] border border-[#e3e9dd] dark:border-[#242a24] shadow-[0_12px_32px_rgba(20,23,20,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] overflow-hidden"
                  >
                    {(
                      [
                        { value: 'all', label: t.allPlatforms },
                        { value: 'udemy', label: t.platformUdemy },
                        { value: 'coursera', label: t.platformCoursera },
                      ] as const
                    ).map((option) => {
                      const active = platformFilter === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setPlatformFilter(option.value);
                            setPlatformOpen(false);
                            setPage(1);
                          }}
                          className={`w-full h-9 px-3 flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#f1f5ec] dark:bg-[#1e231e] text-[#141714] dark:text-[#f2f4f1]'
                              : 'text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#f6f8f3] dark:hover:bg-[#1b201b]'
                          }`}
                        >
                          <span>{option.label}</span>
                          {active ? (
                            <span className="text-forest-600 dark:text-matcha-400" aria-hidden="true">
                              ✓
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="relative -mx-4 md:mx-0">
            <div
              ref={categoryScrollRef}
              className="no-scrollbar flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto px-4 pr-8 pb-1 md:flex-wrap md:justify-center md:overflow-visible md:px-0 md:pr-0"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => selectCategory(cat)}
                    className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm rounded-full font-semibold active:scale-95 transition-all ${
                      active
                        ? 'bg-matcha-400 text-obsidian-950 shadow-sm'
                        : 'bg-white dark:bg-[#161a16] text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#e7ede1] dark:hover:bg-[#222722] shadow-[0_1px_6px_rgba(20,23,20,0.04)]'
                    }`}
                  >
                    {translateCategory(lang, cat)}
                  </button>
                );
              })}
            </div>
            {categoryScroll.left ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-canvas-light dark:from-canvas-dark to-transparent md:hidden"
              />
            ) : null}
            {categoryScroll.right ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-canvas-light dark:from-canvas-dark to-transparent md:hidden"
              />
            ) : null}
          </div>
        </section>

        <section id="courseGrid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {loading
            ? Array.from({ length: PER_PAGE }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#161a16] rounded-2xl overflow-hidden shadow-[0_2px_14px_rgba(20,23,20,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] animate-pulse"
                >
                  <div className="aspect-[16/9] bg-[#e7ebe2] dark:bg-[#1f241f]" />
                  <div className="p-3.5 sm:p-4 space-y-3">
                    <div className="h-4 bg-[#e7ebe2] dark:bg-[#1f241f] rounded-lg w-4/5" />
                    <div className="h-3 bg-[#eef2e9] dark:bg-[#1a1f1a] rounded-lg w-full" />
                    <div className="h-3 bg-[#eef2e9] dark:bg-[#1a1f1a] rounded-lg w-2/3" />
                    <div className="pt-3 flex items-center justify-between">
                      <div className="h-3 bg-[#eef2e9] dark:bg-[#1a1f1a] rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))
            : pageItems.map((course, idx) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  lang={lang}
                  t={t}
                  index={idx}
                />
              ))}
        </section>

        {isEmpty ? (
          <section className="max-w-3xl mx-auto py-12 sm:py-16 px-4 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-center md:text-left">
            <CourseHubMascot
              variant="empty"
              className="w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 shrink-0"
            />

            <div className="flex flex-col items-center md:items-start max-w-md">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
                {courses.length === 0 ? t.emptyDbTitle : t.emptyTitle}
              </h3>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
                {courses.length === 0 ? t.emptyDbDesc : t.emptyDesc}
              </p>

              {courses.length === 0 ? (
                <button
                  type="button"
                  onClick={reloadCourses}
                  className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-7 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-sm font-bold shadow-[0_4px_16px_rgba(152,203,116,0.35)] hover:shadow-[0_6px_22px_rgba(152,203,116,0.45)] active:scale-[0.97] transition-all duration-200"
                >
                  {t.emptyReloadBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-7 rounded-xl bg-matcha-400 hover:bg-matcha-300 text-obsidian-950 text-sm font-bold shadow-[0_4px_16px_rgba(152,203,116,0.35)] hover:shadow-[0_6px_22px_rgba(152,203,116,0.45)] active:scale-[0.97] transition-all duration-200"
                >
                  {t.emptyResetBtn}
                </button>
              )}

              <p className="mt-5 text-xs text-[#7c847b] dark:text-[#6f776e]">{t.emptyTip}</p>
            </div>
          </section>
        ) : null}

        {!loading && totalItems > 0 && totalPages > 1 ? (
          <section className="mt-10 flex flex-col items-center">
            <nav aria-label="Pagination" className="flex items-center flex-wrap justify-center gap-1.5">
              <button
                type="button"
                onClick={() => goToPage(Math.max(1, safePage - 1))}
                disabled={safePage === 1}
                className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#161a16] shadow-sm text-sm font-medium text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#edf2e7] dark:hover:bg-obsidian-800 disabled:opacity-45 disabled:pointer-events-none flex items-center gap-1 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                {t.prevBtn}
              </button>

              {getPageItems(safePage, totalPages).map((item, idx) => {
                if (item === 'ellipsis') {
                  return (
                    <span
                      key={`ellipsis-${idx}`}
                      aria-hidden="true"
                      className="min-w-[36px] h-9 px-1.5 flex items-center justify-center text-sm font-semibold text-[#7a8279] dark:text-[#8a9189] select-none"
                    >
                      ...
                    </span>
                  );
                }

                const pageNum = item;
                const isCurrent = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => goToPage(pageNum)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`min-w-[36px] h-9 px-3 rounded-xl text-sm font-semibold active:scale-95 transition-all ${
                      isCurrent
                        ? 'bg-matcha-400 text-obsidian-950 shadow-sm'
                        : 'bg-white dark:bg-[#161a16] text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#edf2e7] dark:hover:bg-obsidian-800 shadow-sm'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                disabled={safePage === totalPages}
                className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#161a16] shadow-sm text-sm font-medium text-[#4d544c] dark:text-[#b2b9b1] hover:bg-[#edf2e7] dark:hover:bg-obsidian-800 disabled:opacity-45 disabled:pointer-events-none flex items-center gap-1 active:scale-95 transition-all"
              >
                {t.nextBtn}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </nav>
          </section>
        ) : null}

        <div className="mx-auto w-full">
          <Guide t={t} />
          <FAQ t={t} />
        </div>
      </main>

      <Footer t={t} />

      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
