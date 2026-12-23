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

export type FaqItem = {
  question: string;
  answer: string;
  link?: {
    label: string;
    href: string;
  };
};

export type Dictionary = {
  pageTitle: string;
  navWa: string;
  themeTitle: string;
  heroLead: string;
  heroAccent: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  clearSearchTitle: string;
  allPlatforms: string;
  platformUdemy: string;
  platformCoursera: string;
  platformFilterTitle: string;
  allCategories: string;
  categories: Record<string, string>;
  languages: Record<string, string>;
  levels: Record<string, string>;
  badgeExpired: string;
  badgeSoldOut: string;
  badgeNew: string;
  badgeLimitedFree: string;
  badgeFreeTrial: string;
  accessFullFree: string;
  accessLimitedFree: string;
  accessFreeTrial: string;
  accessFullFreeDesc: string;
  accessLimitedFreeDesc: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyTip: string;
  emptyDbTitle: string;
  emptyDbDesc: string;
  emptyResetBtn: string;
  emptyReloadBtn: string;
  prevBtn: string;
  nextBtn: string;
  faqEyebrow: string;
  faqTitle: string;
  faqItems: FaqItem[];
  footerDesc: string;
  footerWaBtn: string;
  footerTopBtn: string;
  footerLeft: string;
  footerRight: string;
  modalPromoFree: string;
  modalPromoExpired: string;
  modalLifetime: string;
  modalStatusExpired: string;
  modalStatusSoldOut: string;
  modalStatusSlots: (slots: number) => string;
  modalStudents: (raw: string | number | null | undefined) => string;
  modalDuration: (hours: number) => string;
  modalLabelRating: string;
  modalNoRating: string;
  modalLabelDuration: string;
  modalLabelLanguage: string;
  modalLabelLevel: string;
  modalHighlightsTitle: string;
  modalCouponLabel: string;
  modalCopyBtn: string;
  modalCopiedBtn: string;
  modalInstructorLabel: string;
  modalProviderLabel: string;
  modalCertificateLabel: string;
  modalCourseraAudit: string;
  modalOpenCoursera: string;
  modalNoRatingTitle: string;
  modalEnrollLocked: string;
  modalEnrollFree: string;
  modalViewUdemy: string;
  modalShareTitle: string;
  detailBreadcrumbCatalog: string;
  detailNewRelease: string;
  detailFreeStatus: string;
  detailClaimTitle: string;
  detailCopyBtn: string;
  detailCopiedBtn: string;
  detailCopyOpenUdemy: string;
  detailViewUdemyExpired: string;
  detailCouponExpiredNote: string;
  detailOpenCoursera: string;
  detailShareCourse: string;
  detailPriceNote: string;
  detailTelegramTitle: string;
  detailTelegramDesc: string;
  detailTelegramBtn: string;
  detailRelatedTitle: (category: string) => string;
  detailViewAll: string;
  detailAccessLabel: string;
  detailCertificateLabel: string;
  toastShareCourseCopied: string;
  toastMustCopyFirst: string;
  toastCouponCopiedSlot: (code: string) => string;
  toastCouponCopiedAgain: (code: string) => string;
  toastShareCopied: (title: string) => string;
  toastWaCopied: string;
  toastApiError: string;
};

export const I18N: Record<Lang, Dictionary> = {
  id: {
    pageTitle: 'CourseHub — Katalog Kursus Gratis (Udemy & Coursera)',
    navWa: 'Channel Telegram',
    themeTitle: 'Ganti Tema',
    heroLead: 'Belajar Skill Baru',
    heroAccent: 'Tanpa Biaya',
    heroSubtitle:
      'Kumpulan kursus 100% gratis dari Udemy & Coursera yang diperbarui otomatis setiap hari. Salin kupon atau akses langsung sebelum kuota habis.',
    searchPlaceholder: 'Cari judul kursus, instruktur, atau institusi...',
    clearSearchTitle: 'Hapus pencarian',
    allPlatforms: 'Semua Platform',
    platformUdemy: 'Udemy',
    platformCoursera: 'Coursera',
    platformFilterTitle: 'Filter platform',
    allCategories: 'Semua Kategori',
    categories: {
      Business: 'Bisnis',
      'Finance & Accounting': 'Keuangan & Akuntansi',
      'Health & Fitness': 'Kesehatan & Kebugaran',
      'IT & Software': 'IT & Perangkat Lunak',
      'Office Productivity': 'Produktivitas Kantor',
      Design: 'Desain',
      Bahasa: 'Bahasa',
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
    badgeSoldOut: 'Kuota Habis',
    badgeNew: 'BARU',
    badgeLimitedFree: 'Gratis Terbatas',
    badgeFreeTrial: 'Uji Coba Gratis',
    accessFullFree: 'Gratis Penuh',
    accessLimitedFree: 'Gratis Terbatas',
    accessFreeTrial: 'Uji Coba Gratis',
    accessFullFreeDesc: 'Seluruh materi belajar dapat diakses gratis tanpa batas waktu dan tanpa kartu kredit.',
    accessLimitedFreeDesc: 'Materi dapat dipelajari gratis dengan akun Coursera gratis (mode Audit). Sertifikat bersifat opsional/berbayar.',
    emptyTitle: 'Tidak ada kursus ditemukan',
    emptyDesc: 'Coba ubah kata kunci pencarian atau pilih kategori lain.',
    emptyTip: 'Tip: gunakan kata kunci yang lebih umum atau pilih platform/kategori lain.',
    emptyDbTitle: 'Belum ada data kursus di database',
    emptyDbDesc: 'Scraper sedang mengambil kupon terbaru. Tunggu beberapa detik lalu klik Muat Ulang.',
    emptyResetBtn: 'Tampilkan Semua Kursus',
    emptyReloadBtn: 'Muat Ulang',
    prevBtn: 'Sebelumnya',
    nextBtn: 'Berikutnya',
    faqEyebrow: 'PERTANYAAN UMUM',
    faqTitle: 'Sering Ditanyakan',
    faqItems: [
      {
        question: 'Apakah kupon kursus di CourseHub legal dan resmi?',
        answer:
          'Sepenuhnya legal dan 100% resmi. Udemy menyediakan fitur resmi bagi para instruktur untuk membuat serta membagikan kupon promosi gratis kepada siswa. ',
        link: {
          label: 'Pelajari selengkapnya di pusat bantuan Udemy.',
          href: 'https://support.udemy.com/hc/en-us/articles/229603968-How-to-Create-and-Manage-Course-Coupons',
        },
      },
      {
        question: 'Bagaimana cara mendapatkan kursus Udemy 100% gratis di CourseHub?',
        answer:
          'Pilih kursus yang Anda minati, klik tombol "Salin Kode" pada popup detail kursus, lalu klik "Daftar Gratis". Anda akan diarahkan ke halaman resmi Udemy dengan kode kupon diskon 100% yang siap digunakan saat checkout.',
      },
      {
        question: 'Apakah kursus yang sudah diklaim berlaku seumur hidup?',
        answer:
          'Ya! Setelah Anda berhasil mendaftar (enroll) di Udemy menggunakan kupon gratis sebelum kuota habis, kursus tersebut akan tersimpan permanen di akun Udemy Anda dan dapat diakses seumur hidup kapan saja.',
      },
      {
        question: 'Mengapa harga kursus di Udemy tiba-tiba kembali berbayar?',
        answer:
          'Setiap kupon promosi dari instruktur Udemy memiliki batas kuota klaim (umumnya 100 hingga 1.000 peserta pertama) atau batas waktu tertentu. Jika kuota sudah terpenuhi, Udemy otomatis mengembalikan harga normal dan sistem kami akan menandainya sebagai Kedaluwarsa.',
      },
      {
        question: 'Apakah kursus gratis dari kupon ini tetap mendapatkan sertifikat?',
        answer:
          'Untuk kursus video berbayar yang diklaim menggunakan kupon 100% gratis, Anda tetap mendapatkan Certificate of Completion resmi dari Udemy setelah menyelesaikan seluruh materi (kecuali untuk kategori Practice Test yang memang tidak menyediakan sertifikat dari Udemy).',
      },
      {
        question: 'Seberapa sering daftar kursus di CourseHub diperbarui?',
        answer:
          'Kupon kursus Udemy dipindai dan divalidasi ulang secara otomatis setiap 15 menit, sedangkan katalog kursus gratis Coursera diperbarui setiap 8 jam sekali agar tetap segar dan akurat.',
      },
      {
        question: 'Apa perbedaan kursus Udemy dan Coursera di CourseHub?',
        answer:
          'Kursus Udemy menggunakan kode kupon 100% gratis berkuota terbatas (berlaku seumur hidup setelah diklaim). Kursus Coursera merupakan akses gratis atau mode audit resmi tanpa perlu kode kupon dan tanpa kartu kredit—cukup klik "Buka di Coursera".',
      },
    ],
    footerDesc:
      'Kumpulan kursus 100% gratis dari Udemy & Coursera yang diperbarui otomatis setiap hari.',
    footerWaBtn: 'Channel Telegram',
    footerTopBtn: 'Ke Atas',
    footerLeft: '© 2026 CourseHub. Seluruh hak cipta dilindungi.',
    footerRight: 'Kuota kupon sewaktu-waktu dapat habis.',
    modalPromoFree: '100% Gratis',
    modalPromoExpired: 'Kedaluwarsa',
    modalLifetime: 'Akses Seumur Hidup',
    modalStatusExpired: 'Kupon kedaluwarsa',
    modalStatusSoldOut: 'Kuota kupon habis',
    modalStatusSlots: (slots) => `Tersisa ${slots} slot kupon`,
    modalStudents: (raw) => formatStudentCount(raw, 'id'),
    modalDuration: (hours) => `${hours} jam`,
    modalLabelRating: 'Penilaian',
    modalNoRating: 'Belum ada',
    modalLabelDuration: 'Durasi',
    modalLabelLanguage: 'Bahasa',
    modalLabelLevel: 'Tingkat',
    modalHighlightsTitle: 'Yang Akan Dipelajari',
    modalCouponLabel: 'Kode Kupon Gratis 100%',
    modalCopyBtn: 'Salin Kode',
    modalCopiedBtn: 'Tersalin',
    modalInstructorLabel: 'Instruktur:',
    modalProviderLabel: 'Institusi:',
    modalCertificateLabel: 'Sertifikat:',
    modalCourseraAudit: 'Akses Audit Gratis',
    modalOpenCoursera: 'Buka di Coursera ↗',
    modalNoRatingTitle: 'Belum ada penilaian',
    modalEnrollLocked: 'Salin Kode Dulu',
    modalEnrollFree: 'Daftar Gratis',
    modalViewUdemy: 'Lihat di Udemy',
    modalShareTitle: 'Bagikan kursus',
    detailBreadcrumbCatalog: 'Katalog',
    detailNewRelease: 'Baru dirilis',
    detailFreeStatus: '100% Gratis',
    detailClaimTitle: 'Klaim Kupon Gratis',
    detailCopyBtn: 'Salin',
    detailCopiedBtn: 'Tersalin',
    detailCopyOpenUdemy: 'Salin Kode & Buka di Udemy',
    detailViewUdemyExpired: 'Lihat Kursus di Udemy',
    detailCouponExpiredNote: 'Kupon gratis sudah habis/kedaluwarsa, namun Anda tetap bisa membuka halaman kursus di Udemy.',
    detailOpenCoursera: 'Buka di Coursera',
    detailShareCourse: 'Bagikan Tautan Kursus',
    detailPriceNote: 'Cek kembali harga saat checkout dan pastikan harganya Rp 0 sebelum mendaftar.',
    detailTelegramTitle: 'Dapatkan Kupon Terbaru',
    detailTelegramDesc: 'Ikuti Channel Telegram CourseHub untuk update kupon gratis setiap hari.',
    detailTelegramBtn: 'Gabung Channel Telegram',
    detailRelatedTitle: (category) => `Kursus ${category} Gratis Lainnya`,
    detailViewAll: 'Lihat semua →',
    detailAccessLabel: 'Akses Kursus',
    detailCertificateLabel: 'Sertifikat:',
    toastShareCourseCopied: 'Tautan kursus berhasil disalin!',
    toastMustCopyFirst: 'Salin kode kupon terlebih dahulu sebelum mendaftar!',
    toastCouponCopiedSlot: (code) => `Kode ${code} disalin! Slot terpakai & tombol Daftar terbuka.`,
    toastCouponCopiedAgain: (code) => `Kode kupon ${code} berhasil disalin!`,
    toastShareCopied: (title) => `Tautan "${title}" berhasil disalin!`,
    toastWaCopied: 'Tautan Channel Telegram CourseHub berhasil disalin!',
    toastApiError: 'Gagal memuat data dari server.',
  },
  en: {
    pageTitle: 'CourseHub — Free Courses Catalog (Udemy & Coursera)',
    navWa: 'Telegram',
    themeTitle: 'Toggle Theme',
    heroLead: 'Learn New Skills',
    heroAccent: 'For Free',
    heroSubtitle:
      'A collection of 100% free courses from Udemy & Coursera updated automatically every day. Copy coupons or access directly before slots run out.',
    searchPlaceholder: 'Search course title, instructor, or institution...',
    clearSearchTitle: 'Clear search',
    allPlatforms: 'All Platforms',
    platformUdemy: 'Udemy',
    platformCoursera: 'Coursera',
    platformFilterTitle: 'Filter platform',
    allCategories: 'All Categories',
    categories: {
      Business: 'Business',
      'Finance & Accounting': 'Finance & Accounting',
      'Health & Fitness': 'Health & Fitness',
      'IT & Software': 'IT & Software',
      'Office Productivity': 'Office Productivity',
      Design: 'Design',
      Bahasa: 'Language',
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
    badgeSoldOut: 'Sold Out',
    badgeNew: 'NEW',
    badgeLimitedFree: 'Limited Free',
    badgeFreeTrial: 'Free Trial',
    accessFullFree: 'Full Free',
    accessLimitedFree: 'Limited Free',
    accessFreeTrial: 'Free Trial',
    accessFullFreeDesc: 'All learning materials are accessible for free with no time limit and no credit card required.',
    accessLimitedFreeDesc: 'Course content is free to learn with a free Coursera account (Audit mode). Certificate is optional/paid.',
    emptyTitle: 'No courses found',
    emptyDesc: 'Try adjusting your search keywords or selecting another category.',
    emptyTip: 'Tip: try broader keywords or choose another platform/category.',
    emptyDbTitle: 'No courses in database yet',
    emptyDbDesc: 'The scraper is fetching fresh coupons. Wait a few seconds and click Reload.',
    emptyResetBtn: 'Show All Courses',
    emptyReloadBtn: 'Reload',
    prevBtn: 'Previous',
    nextBtn: 'Next',
    faqEyebrow: 'FAQ',
    faqTitle: 'Frequently Asked Questions',
    faqItems: [
      {
        question: 'Are the course coupons on CourseHub legal and official?',
        answer:
          'Completely legal and 100% official. Udemy provides built-in tools for instructors to create and share promotional free coupons for their courses. ',
        link: {
          label: 'Learn more in the Udemy Help Center.',
          href: 'https://support.udemy.com/hc/en-us/articles/229603968-How-to-Create-and-Manage-Course-Coupons',
        },
      },
      {
        question: 'How do I claim a 100% free Udemy course on CourseHub?',
        answer:
          'Select the course you are interested in, click "Copy Code" in the course detail popup, and then click "Enroll Free". You will be redirected to the official Udemy page with the 100% discount coupon ready to apply at checkout.',
      },
      {
        question: 'Do claimed courses include lifetime access?',
        answer:
          'Yes! Once you successfully enroll on Udemy using the free coupon before slots run out, the course stays permanently in your Udemy library with full lifetime access.',
      },
      {
        question: 'Why did a course price revert to paid on Udemy?',
        answer:
          'Each promotional coupon issued by Udemy instructors has a limited redemption quota (typically the first 100 to 1,000 students) or time limit. Once claimed, Udemy reverts the course to its regular price and our system marks it as Expired.',
      },
      {
        question: 'Do courses claimed with these coupons still include a certificate?',
        answer:
          'For standard video courses claimed via a 100% off coupon, you still receive an official Udemy Certificate of Completion upon finishing all lectures (excluding Practice Test courses, which do not include certificates on Udemy).',
      },
      {
        question: 'How often are courses updated on CourseHub?',
        answer:
          'Udemy course coupons are automatically scanned and re-verified every 15 minutes, while the free Coursera catalog is updated every 8 hours to keep everything fresh and accurate.',
      },
      {
        question: 'What is the difference between Udemy and Coursera courses on CourseHub?',
        answer:
          'Udemy courses use limited-quota 100% off coupon codes (lifetime access once redeemed). Coursera courses offer official free or audit access with no coupon code and no credit card required—just click "Open on Coursera".',
      },
    ],
    footerDesc:
      'A collection of 100% free courses from Udemy & Coursera updated automatically every day.',
    footerWaBtn: 'Telegram Channel',
    footerTopBtn: 'Back to Top',
    footerLeft: '© 2026 CourseHub. All rights reserved.',
    footerRight: 'Coupon quotas may expire at any time.',
    modalPromoFree: '100% Free',
    modalPromoExpired: 'Expired',
    modalLifetime: 'Lifetime Access',
    modalStatusExpired: 'Coupon expired',
    modalStatusSoldOut: 'Coupon slots full',
    modalStatusSlots: (slots) => `${slots} coupon slots left`,
    modalStudents: (raw) => formatStudentCount(raw, 'en'),
    modalDuration: (hours) => `${hours} hrs`,
    modalLabelRating: 'Rating',
    modalNoRating: 'No rating',
    modalLabelDuration: 'Duration',
    modalLabelLanguage: 'Language',
    modalLabelLevel: 'Level',
    modalHighlightsTitle: "What You'll Learn",
    modalCouponLabel: '100% Off Coupon Code',
    modalCopyBtn: 'Copy Code',
    modalCopiedBtn: 'Copied',
    modalInstructorLabel: 'Instructor:',
    modalProviderLabel: 'Provider:',
    modalCertificateLabel: 'Certificate:',
    modalCourseraAudit: 'Free Audit Access',
    modalOpenCoursera: 'Open on Coursera ↗',
    modalNoRatingTitle: 'No rating yet',
    modalEnrollLocked: 'Copy Code First',
    modalEnrollFree: 'Enroll Free',
    modalViewUdemy: 'View on Udemy',
    modalShareTitle: 'Share course',
    detailBreadcrumbCatalog: 'Catalog',
    detailNewRelease: 'Newly released',
    detailFreeStatus: '100% Free',
    detailClaimTitle: 'Claim Free Coupon',
    detailCopyBtn: 'Copy',
    detailCopiedBtn: 'Copied',
    detailCopyOpenUdemy: 'Copy Code & Open on Udemy',
    detailViewUdemyExpired: 'View Course on Udemy',
    detailCouponExpiredNote: 'The free coupon has expired or slots are full, but you can still open the course page on Udemy.',
    detailOpenCoursera: 'Open on Coursera',
    detailShareCourse: 'Share Course Link',
    detailPriceNote: 'Check the price again at checkout and make sure it is Rp 0 before enrolling.',
    detailTelegramTitle: 'Get Fresh Coupons',
    detailTelegramDesc: 'Follow the CourseHub Telegram Channel for daily free coupon updates.',
    detailTelegramBtn: 'Join Telegram Channel',
    detailRelatedTitle: (category) => `More Free ${category} Courses`,
    detailViewAll: 'View all →',
    detailAccessLabel: 'Course Access',
    detailCertificateLabel: 'Certificate:',
    toastShareCourseCopied: 'Course link copied!',
    toastMustCopyFirst: 'Please copy the coupon code first before enrolling!',
    toastCouponCopiedSlot: (code) => `Code ${code} copied! Slot claimed & Enroll unlocked.`,
    toastCouponCopiedAgain: (code) => `Coupon code ${code} copied to clipboard!`,
    toastShareCopied: (title) => `Link for "${title}" copied!`,
    toastWaCopied: 'CourseHub Telegram Channel link copied!',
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
  'Bahasa',
] as const;

export const TELEGRAM_CHANNEL_URL = 'https://t.me/coursehub_id';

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
