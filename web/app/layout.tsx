import type { Metadata, Viewport } from 'next';
import './globals.css';

const SITE_URL = 'https://course.boocyn.my.id';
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
    'kursus gratis',
    'kupon udemy gratis',
    'udemy free courses',
    'kursus coursera gratis',
    'coursera free courses',
    'kursus online gratis',
    'coupon udemy 100% off',
    'CourseHub',
  ],
  alternates: {
    canonical: '/',
    languages: {
      'id-ID': '/',
      'en-US': '/',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'CourseHub',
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
      </head>
      <body className="font-sans bg-canvas-light bg-grid-light dark:bg-canvas-dark dark:bg-grid-dark bg-grid text-[#141714] dark:text-[#f2f4f1] transition-colors duration-200 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
