export type Lang = 'id' | 'en';

export function formatStudentCount(raw: string | number | null | undefined, lang: Lang): string {
  const str = String(raw ?? '0').trim().toLowerCase();
  if (/k$|rb$/.test(str)) {
    const val = parseFloat(str);
    if (!Number.isNaN(val)) {
      return lang === 'id' ? `${val}rb siswa` : `${val}k students`;
    }
  }
  const num = Number(str.replace(/,/g, ''));
  if (Number.isNaN(num) || num <= 0) {
    return lang === 'id' ? 'Baru dirilis' : 'New release';
  }
  if (num >= 1000) {
    const short = (num / 1000).toFixed(1).replace(/\.0$/, '');
    return lang === 'id' ? `${short}rb siswa` : `${short}k students`;
  }
  return lang === 'id' ? `${Math.round(num)} siswa` : `${Math.round(num)} students`;
}

export type Dictionary = {
  pageTitle: string;
  navWa: string;
  themeTitle: string;
  heroLead: string;
  heroAccent: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  clearSearchTitle: string;
  allCategories: string;
  categories: Record<string, string>;
  languages: Record<string, string>;
  levels: Record<string, string>;
  badgeExpired: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyDbTitle: string;
  emptyDbDesc: string;
  emptyResetBtn: string;
  emptyReloadBtn: string;
  prevBtn: string;
  nextBtn: string;
  footerDesc: string;
  footerWaBtn: string;
  footerTopBtn: string;
  footerLeft: string;
  footerRight: string;
  modalPromoFree: string;
  modalPromoExpired: string;
  modalLifetime: string;
  modalStatusExpired: string;
  modalStatusSlots: (slots: number) => string;
  modalStudents: (raw: string | number | null | undefined) => string;
  modalDuration: (hours: number) => string;
  modalLabelRating: string;
  modalLabelDuration: string;
  modalLabelLanguage: string;
  modalLabelLevel: string;
  modalHighlightsTitle: string;
  modalCouponLabel: string;
  modalCopyBtn: string;
  modalCopiedBtn: string;
  modalInstructorLabel: string;
  modalEnrollLocked: string;
  modalEnrollFree: string;
  modalViewUdemy: string;
  modalShareTitle: string;
  toastMustCopyFirst: string;
  toastCouponCopiedSlot: (code: string) => string;
  toastCouponCopiedAgain: (code: string) => string;
  toastShareCopied: (title: string) => string;
  toastWaCopied: string;
  toastApiError: string;
};

export const I18N: Record<Lang, Dictionary> = {
  id: {
    pageTitle: 'CourseHub — Katalog Kursus Gratis',
    navWa: 'Saluran WA',
    themeTitle: 'Ganti Tema',
    heroLead: 'Belajar Skill Baru',
    heroAccent: 'Tanpa Biaya',
    heroSubtitle:
      'Kumpulan kupon kursus Udemy 100% gratis yang diperbarui otomatis setiap hari. Salin kodenya dan klaim akses seumur hidup sebelum kuota habis.',
    searchPlaceholder: 'Cari judul kursus atau instruktur...',
    clearSearchTitle: 'Hapus pencarian',
    allCategories: 'Semua Kategori',
    categories: {
      Business: 'Bisnis',
      'Finance & Accounting': 'Keuangan & Akuntansi',
      'Health & Fitness': 'Kesehatan & Kebugaran',
      'IT & Software': 'IT & Perangkat Lunak',
      'Office Productivity': 'Produktivitas Kantor',
      Design: 'Desain',
    },
    languages: {
      English: 'Inggris',
      Indonesian: 'Indonesia',
      Spanish: 'Spanyol',
      French: 'Prancis',
      German: 'Jerman',
      Arabic: 'Arab',
      Portuguese: 'Portugis',
      Turkish: 'Turki',
      Hindi: 'Hindi',
      Russian: 'Rusia',
      Japanese: 'Jepang',
      Italian: 'Italia',
    },
    levels: {
      'All Levels': 'Semua Tingkat',
      Beginner: 'Pemula',
      Intermediate: 'Menengah',
      Expert: 'Mahir',
    },
    badgeExpired: 'Kedaluwarsa',
    emptyTitle: 'Tidak ada kursus ditemukan',
    emptyDesc: 'Coba ubah kata kunci pencarian atau pilih kategori lain.',
    emptyDbTitle: 'Belum ada data kursus di database',
    emptyDbDesc: 'Scraper sedang mengambil kupon terbaru. Tunggu beberapa detik lalu klik Muat Ulang.',
    emptyResetBtn: 'Tampilkan Semua Kursus',
    emptyReloadBtn: 'Muat Ulang',
    prevBtn: 'Sebelumnya',
    nextBtn: 'Berikutnya',
    footerDesc:
      'Agregasi kupon kursus Udemy 100% gratis secara otomatis setiap hari sebelum kuota habis.',
    footerWaBtn: 'Saluran WA',
    footerTopBtn: 'Ke Atas',
    footerLeft: '© 2026 CourseHub. Seluruh hak cipta dilindungi.',
    footerRight: 'Kuota kupon sewaktu-waktu dapat habis.',
    modalPromoFree: '100% Gratis',
    modalPromoExpired: 'Kedaluwarsa',
    modalLifetime: 'Akses Seumur Hidup',
    modalStatusExpired: 'Kuota kupon habis',
    modalStatusSlots: (slots) => `Tersisa ${slots} slot kupon`,
    modalStudents: (raw) => formatStudentCount(raw, 'id'),
    modalDuration: (hours) => `${hours} jam`,
    modalLabelRating: 'Penilaian',
    modalLabelDuration: 'Durasi',
    modalLabelLanguage: 'Bahasa',
    modalLabelLevel: 'Tingkat',
    modalHighlightsTitle: 'Yang Akan Dipelajari',
    modalCouponLabel: 'Kode Kupon Gratis 100%',
    modalCopyBtn: 'Salin Kode',
    modalCopiedBtn: 'Tersalin',
    modalInstructorLabel: 'Instruktur:',
    modalEnrollLocked: 'Salin Kode Dulu',
    modalEnrollFree: 'Daftar Gratis',
    modalViewUdemy: 'Lihat di Udemy',
    modalShareTitle: 'Bagikan kursus',
    toastMustCopyFirst: 'Salin kode kupon terlebih dahulu sebelum mendaftar!',
    toastCouponCopiedSlot: (code) => `Kode ${code} disalin! Slot terpakai & tombol Daftar terbuka.`,
    toastCouponCopiedAgain: (code) => `Kode kupon ${code} berhasil disalin!`,
    toastShareCopied: (title) => `Tautan "${title}" berhasil disalin!`,
    toastWaCopied: 'Tautan Saluran WA CourseHub berhasil disalin!',
    toastApiError: 'Gagal memuat data dari server.',
  },
  en: {
    pageTitle: 'CourseHub — Free Courses Catalog',
    navWa: 'WA Channel',
    themeTitle: 'Toggle Theme',
    heroLead: 'Learn New Skills',
    heroAccent: 'For Free',
    heroSubtitle:
      'A collection of 100% free Udemy course coupons updated automatically every day. Copy the code and claim lifetime access before slots run out.',
    searchPlaceholder: 'Search course title or instructor...',
    clearSearchTitle: 'Clear search',
    allCategories: 'All Categories',
    categories: {
      Business: 'Business',
      'Finance & Accounting': 'Finance & Accounting',
      'Health & Fitness': 'Health & Fitness',
      'IT & Software': 'IT & Software',
      'Office Productivity': 'Office Productivity',
      Design: 'Design',
    },
    languages: {
      English: 'English',
      Indonesian: 'Indonesian',
      Spanish: 'Spanish',
      French: 'French',
      German: 'German',
      Arabic: 'Arabic',
      Portuguese: 'Portuguese',
      Turkish: 'Turkish',
      Hindi: 'Hindi',
      Russian: 'Russian',
      Japanese: 'Japanese',
      Italian: 'Italian',
    },
    levels: {
      'All Levels': 'All Levels',
      Beginner: 'Beginner',
      Intermediate: 'Intermediate',
      Expert: 'Expert',
    },
    badgeExpired: 'Expired',
    emptyTitle: 'No courses found',
    emptyDesc: 'Try adjusting your search keywords or selecting another category.',
    emptyDbTitle: 'No courses in database yet',
    emptyDbDesc: 'The scraper is fetching fresh coupons. Wait a few seconds and click Reload.',
    emptyResetBtn: 'Show All Courses',
    emptyReloadBtn: 'Reload',
    prevBtn: 'Previous',
    nextBtn: 'Next',
    footerDesc:
      'Automated 100% free Udemy course coupon aggregator updated daily before quotas run out.',
    footerWaBtn: 'WA Channel',
    footerTopBtn: 'Back to Top',
    footerLeft: '© 2026 CourseHub. All rights reserved.',
    footerRight: 'Coupon quotas may expire at any time.',
    modalPromoFree: '100% Free',
    modalPromoExpired: 'Expired',
    modalLifetime: 'Lifetime Access',
    modalStatusExpired: 'Coupon slots exhausted',
    modalStatusSlots: (slots) => `${slots} coupon slots left`,
    modalStudents: (raw) => formatStudentCount(raw, 'en'),
    modalDuration: (hours) => `${hours} hrs`,
    modalLabelRating: 'Rating',
    modalLabelDuration: 'Duration',
    modalLabelLanguage: 'Language',
    modalLabelLevel: 'Level',
    modalHighlightsTitle: "What You'll Learn",
    modalCouponLabel: '100% Off Coupon Code',
    modalCopyBtn: 'Copy Code',
    modalCopiedBtn: 'Copied',
    modalInstructorLabel: 'Instructor:',
    modalEnrollLocked: 'Copy Code First',
    modalEnrollFree: 'Enroll Free',
    modalViewUdemy: 'View on Udemy',
    modalShareTitle: 'Share course',
    toastMustCopyFirst: 'Please copy the coupon code first before enrolling!',
    toastCouponCopiedSlot: (code) => `Code ${code} copied! Slot claimed & Enroll unlocked.`,
    toastCouponCopiedAgain: (code) => `Coupon code ${code} copied to clipboard!`,
    toastShareCopied: (title) => `Link for "${title}" copied!`,
    toastWaCopied: 'CourseHub WhatsApp Channel link copied!',
    toastApiError: 'Failed to load courses from server.',
  },
};

export const CATEGORIES = [
  'All',
  'Business',
  'Finance & Accounting',
  'Health & Fitness',
  'IT & Software',
  'Office Productivity',
  'Design',
] as const;

export const WA_CHANNEL_URL = 'https://whatsapp.com/channel/coursehub-demo';

export function translateCategory(lang: Lang, rawCategory: string): string {
  const dict = I18N[lang];
  if (rawCategory === 'All') return dict.allCategories;
  return dict.categories[rawCategory] || rawCategory;
}

export function translateLanguage(lang: Lang, rawLang: string): string {
  return I18N[lang].languages[rawLang] || rawLang;
}

export function translateLevel(lang: Lang, rawLevel: string): string {
  return I18N[lang].levels[rawLevel] || rawLevel;
}
