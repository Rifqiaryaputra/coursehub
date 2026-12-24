import type { Metadata, Viewport } from 'next';
import { I18N } from '@/lib/i18n';
import './globals.css';

const SITE_URL = 'https://coursehub.web.id';
const SITE_TITLE = 'CourseHub — Katalog Kursus Gratis (Udemy & Coursera)';
const SITE_DESCRIPTION =
  'Kumpulan kupon kursus Udemy 100% gratis dan kursus gratis Coursera tanpa kartu kredit yang diperbarui otomatis setiap hari.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | CourseHub',
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/logo_boocyn.png',
    shortcut: '/logo_boocyn.png',
    apple: '/logo_boocyn.png',
  },
  keywords: [
    // Utama (ID)
    'coursehub',
    'kursus gratis',
    'kursus online gratis',
    'kursus udemy gratis',
    'kupon udemy gratis',
    'kupon udemy 100% gratis',
    'kode kupon udemy terbaru',
    'kursus coursera gratis',
    'belajar online gratis bersertifikat',
    'kursus gratis bersertifikat',
    'kelas gratis online',
    'belajar skill baru gratis',
    'udemy gratis hari ini',
    'coursera gratis tanpa kartu kredit',
    'katalog kursus gratis',
    // Kategori Populer (ID)
    'kursus programming gratis',
    'kursus it gratis',
    'kursus python gratis',
    'kursus web development gratis',
    'kursus desain gratis',
    'kursus digital marketing gratis',
    'kursus bisnis gratis',
    'kursus excel gratis',
    'kursus bahasa inggris gratis',
    // Utama & Global (EN)
    'free udemy coupons',
    '100 off udemy coupons',
    'udemy coupon codes daily',
    'free udemy courses',
    'free coursera courses',
    'coursera audit free',
    'free online courses with certificate',
    'free courses catalog',
    'learn new skills for free',
    'daily free courses',
  ],
  alternates: {
    canonical: '/',
    languages: {
      'id-ID': '/',
      'en-US': '/',
    },
  },
  openGraph: {
    url: 'https://coursehub.web.id',
    siteName: 'CourseHub',
    locale: 'id_ID',
    type: 'website',
    alternateLocale: ['en_US'],
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: 'https://placehold.co/1200x630/1e2a1d/b8df9b?text=CourseHub',
        width: 1200,
        height: 630,
        alt: 'CourseHub — Katalog Kursus Gratis (Udemy & Coursera)',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['https://placehold.co/1200x630/1e2a1d/b8df9b?text=CourseHub'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f6ee' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0f0c' },
  ],
};

const themeInitScript = `try{if(localStorage.getItem('coursehub_theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}`;

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'CourseHub',
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: 'id-ID',
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: I18N.id.faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim(),
        },
      })),
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7218266208735430"
          crossOrigin="anonymous"
        ></script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="font-sans bg-canvas-light bg-grid-light dark:bg-canvas-dark dark:bg-grid-dark bg-grid text-[#141714] dark:text-[#f2f4f1] transition-colors duration-200 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
