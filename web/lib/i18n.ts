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

export type GuideStep = {
  title: string;
  description: string;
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
  guideEyebrow: string;
  guideTitle: string;
  guideSubtitle: string;
  guideSteps: GuideStep[];
  footerDesc: string;
  footerWaBtn: string;
  footerTopBtn: string;
  footerLeft: string;
  footerRight: string;
  footerNavTitle: string;
  footerAbout: string;
  footerPrivacy: string;
  footerContact: string;
  footerDisclaimer: string;
  footerGuides: string;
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

export const TELEGRAM_CHANNEL_URL = 'https://t.me/coursehub_id';
export const CONTACT_EMAIL = 'boocyncode@gmail.com';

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
        question: 'Apakah semua kursus di CourseHub benar-benar gratis?',
        answer:
          'Ya, CourseHub hanya menampilkan kursus yang sedang dapat diikuti secara gratis. Kursus Udemy menggunakan kupon 100% gratis resmi dari instruktur, sedangkan kursus Coursera dapat diakses gratis dalam mode Audit atau akses gratis penuh tanpa kartu kredit. Beberapa materi lanjutan atau sertifikat di Coursera mungkin berbayar, dan informasinya selalu kami cantumkan di halaman detail kursus.',
      },
      {
        question: 'Kenapa kupon Udemy kadang sudah berbayar / habis?',
        answer:
          'Kupon promosi dari instruktur Udemy memiliki kuota klaim terbatas (umumnya 100 hingga 1.000 peserta pertama) dan batas waktu tertentu. Setelah kuota terpenuhi atau masa berlaku berakhir, Udemy otomatis mengembalikan harga normal. Sistem CourseHub memvalidasi ulang kupon secara berkala dan menandai kupon yang sudah tidak berlaku sebagai Kedaluwarsa atau Kuota Habis.',
      },
      {
        question: 'Apakah kursus gratis di Udemy/Coursera mendapatkan sertifikat?',
        answer:
          'Untuk kursus video Udemy yang diklaim dengan kupon 100% gratis, Anda tetap mendapatkan Certificate of Completion resmi setelah menyelesaikan seluruh materi (kecuali kategori Practice Test). Di Coursera, mode Audit gratis umumnya tidak menyertakan sertifikat; sertifikat hanya tersedia jika kursus menawarkan akses gratis penuh, program financial aid, atau pembelian terpisah.',
      },
      {
        question: 'Seberapa sering daftar kursus diperbarui?',
        answer:
          'Kupon kursus Udemy dipindai dan divalidasi ulang secara otomatis setiap 15 menit, sedangkan katalog kursus gratis Coursera diperbarui setiap 8 jam. Katalog di halaman beranda selalu menampilkan data terbaru sehingga peluang Anda mendapatkan kupon yang masih aktif lebih besar.',
      },
      {
        question: 'Bagaimana cara mendapat notifikasi kupon terbaru lebih cepat?',
        answer:
          'Ikuti Channel Telegram resmi CourseHub agar tidak melewatkan kupon baru yang kuotanya cepat habis. Kupon terbaik biasanya dibagikan ke channel lebih dulu sebelum tampil di katalog.',
        link: {
          label: 'Gabung Channel Telegram CourseHub.',
          href: TELEGRAM_CHANNEL_URL,
        },
      },
    ],
    guideEyebrow: 'PANDUAN & FAQ',
    guideTitle: 'Cara Klaim Kupon Kursus Gratis',
    guideSubtitle:
      'Ikuti tiga langkah singkat berikut agar kursus gratis berhasil masuk ke akun belajar Anda sebelum kuota kupon habis.',
    guideSteps: [
      {
        title: 'Pilih kursus yang diminati',
        description:
          'Telusuri katalog atau gunakan pencarian dan filter kategori, lalu buka halaman detail kursus untuk melihat informasi kupon, kuota, dan platform penyelenggara.',
      },
      {
        title: 'Salin kode & buka platform',
        description:
          'Klik tombol "Salin Kode & Buka di Udemy" untuk kursus Udemy. Untuk kursus Coursera, langsung klik "Buka di Coursera" tanpa perlu kode kupon.',
      },
      {
        title: 'Pastikan harga tertulis Rp 0 / Gratis',
        description:
          'Periksa kembali harga di halaman checkout sebelum menekan tombol daftar. Jika harga sudah berbayar, berarti kuota kupon habis atau kupon kedaluwarsa; pilih kursus gratis lain di katalog.',
      },
    ],
    footerDesc:
      'Kumpulan kursus 100% gratis dari Udemy & Coursera yang diperbarui otomatis setiap hari.',
    footerWaBtn: 'Channel Telegram',
    footerTopBtn: 'Ke Atas',
    footerLeft: '© 2026 CourseHub. Seluruh hak cipta dilindungi.',
    footerRight: 'Kuota kupon sewaktu-waktu dapat habis.',
    footerNavTitle: 'Informasi',
    footerAbout: 'Tentang Kami',
    footerPrivacy: 'Kebijakan Privasi',
    footerContact: 'Kontak',
    footerDisclaimer: 'Penyangkalan',
    footerGuides: 'Panduan',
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
        question: 'Are all courses on CourseHub really free?',
        answer:
          'Yes. CourseHub only lists courses that can currently be taken for free. Udemy courses use official 100% off coupons from instructors, while Coursera courses are available through free Audit mode or full free access with no credit card required. Some advanced materials or certificates on Coursera may be paid, and we always note this on the course detail page.',
      },
      {
        question: 'Why do Udemy coupons sometimes become paid or sell out?',
        answer:
          'Promotional coupons from Udemy instructors have a limited redemption quota (typically the first 100 to 1,000 students) and a time limit. Once the quota is filled or the coupon expires, Udemy automatically restores the regular price. CourseHub re-verifies coupons regularly and marks inactive coupons as Expired or Sold Out.',
      },
      {
        question: 'Do free Udemy/Coursera courses include a certificate?',
        answer:
          'For Udemy video courses claimed with a 100% off coupon, you still receive an official Certificate of Completion after finishing all lectures (excluding Practice Test courses). On Coursera, free Audit mode generally does not include a certificate; certificates are only available when a course offers full free access, financial aid, or a separate purchase.',
      },
      {
        question: 'How often is the course list updated?',
        answer:
          'Udemy course coupons are automatically scanned and re-verified every 15 minutes, while the free Coursera catalog is updated every 8 hours. The catalog on the homepage always shows the latest data so you have a better chance of claiming active coupons.',
      },
      {
        question: 'How can I get notified about the newest coupons faster?',
        answer:
          'Follow the official CourseHub Telegram Channel so you do not miss new coupons that run out quickly. The best coupons are usually shared in the channel before they appear in the catalog.',
        link: {
          label: 'Join the CourseHub Telegram Channel.',
          href: TELEGRAM_CHANNEL_URL,
        },
      },
    ],
    guideEyebrow: 'GUIDE & FAQ',
    guideTitle: 'How to Claim Free Course Coupons',
    guideSubtitle:
      'Follow these three quick steps to add a free course to your learning account before the coupon quota runs out.',
    guideSteps: [
      {
        title: 'Choose a course you like',
        description:
          'Browse the catalog or use search and category filters, then open the course detail page to check the coupon, remaining quota, and hosting platform.',
      },
      {
        title: 'Copy the code & open the platform',
        description:
          'Click "Copy Code & Open on Udemy" for Udemy courses. For Coursera courses, simply click "Open on Coursera" — no coupon code is needed.',
      },
      {
        title: 'Confirm the price is $0 / Free',
        description:
          'Double-check the price on the checkout page before clicking enroll. If it shows a paid price, the coupon quota is full or the coupon has expired; pick another free course from the catalog.',
      },
    ],
    footerDesc:
      'A collection of 100% free courses from Udemy & Coursera updated automatically every day.',
    footerWaBtn: 'Telegram Channel',
    footerTopBtn: 'Back to Top',
    footerLeft: '© 2026 CourseHub. All rights reserved.',
    footerRight: 'Coupon quotas may expire at any time.',
    footerNavTitle: 'Information',
    footerAbout: 'About Us',
    footerPrivacy: 'Privacy Policy',
    footerContact: 'Contact',
    footerDisclaimer: 'Disclaimer',
    footerGuides: 'Guides',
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
