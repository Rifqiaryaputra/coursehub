import { CONTACT_EMAIL, TELEGRAM_CHANNEL_URL, type Lang } from '@/lib/i18n';

export type TrustPageKey = 'about' | 'privacy-policy' | 'contact' | 'disclaimer';

export type TrustLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type TrustSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  links?: TrustLink[];
};

export type TrustContent = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: TrustSection[];
};

export const TRUST_CONTENT: Record<Lang, Record<TrustPageKey, TrustContent>> = {
  id: {
    about: {
      eyebrow: 'TENTANG KAMI',
      title: 'Tentang CourseHub',
      intro:
        'CourseHub (coursehub.web.id) adalah platform kurasi kursus gratis yang mengumpulkan kursus 100% gratis dari Udemy dan Coursera untuk pelajar Indonesia. Katalog kami diperbarui setiap hari agar Anda selalu mendapatkan kupon dan kelas gratis yang masih aktif.',
      sections: [
        {
          heading: 'Misi kami',
          paragraphs: [
            'CourseHub lahir dari kebutuhan sederhana: menemukan kursus online berkualitas yang benar-benar gratis sering kali membingungkan karena kupon cepat habis, tautan tersebar di banyak tempat, dan informasi kuota sulit dipantau. Kami merapikan proses itu menjadi satu katalog yang mudah ditelusuri.',
            'Kami percaya belajar skill baru tidak harus selalu mahal. Dengan kurasi yang rapi, pelajar, mahasiswa, dan profesional di Indonesia dapat memanfaatkan promo resmi dari instruktur Udemy serta akses gratis Coursera tanpa harus membayar biaya pendaftaran.',
          ],
        },
        {
          heading: 'Bagaimana kurasi bekerja',
          bullets: [
            'Kupon Udemy dipindai dan divalidasi ulang secara otomatis setiap 15 menit untuk memeriksa apakah kode masih berlaku dan kuota masih tersedia.',
            'Katalog kursus gratis Coursera diperbarui setiap 8 jam dengan menelusuri kelas yang tersedia dalam mode Audit atau akses gratis penuh.',
            'Setiap entri menampilkan informasi kategori, tingkat kesulitan, bahasa, durasi, jumlah siswa, dan status kupon agar Anda dapat menilai relevansi kursus sebelum membuka platform asal.',
            'Kupon yang sudah kedaluwarsa atau kuotanya habis ditandai secara otomatis sehingga Anda tidak membuang waktu mencoba kode yang tidak aktif.',
          ],
        },
        {
          heading: 'Manfaat bagi pelajar dan profesional',
          bullets: [
            'Hemat biaya: temukan kursus premium yang sedang dibagikan gratis oleh instruktur tanpa perlu berlangganan.',
            'Hemat waktu: gunakan pencarian, filter platform, dan kategori untuk menemukan topik yang relevan dalam hitungan detik.',
            'Pengalaman belajar seumur hidup: kursus Udemy yang berhasil diklaim dengan kupon gratis tersimpan permanen di akun belajar Anda.',
            'Fleksibel untuk semua level: tersedia kursus pemula hingga mahir di bidang IT, desain, bisnis, keuangan, produktivitas kantor, kesehatan, dan bahasa.',
          ],
        },
        {
          heading: 'Komitmen pengalaman belajar yang bersih',
          paragraphs: [
            'Kami berkomitmen menjaga CourseHub tetap nyaman digunakan. Halaman katalog dirancang tanpa pop-up yang menghalangi, tanpa jendela iklan yang menutupi tombol klaim, dan tanpa langkah berlebihan sebelum Anda bisa melihat detail kursus. Iklan yang ditampilkan digunakan untuk mendukung biaya operasional dan selalu dipisahkan dari konten utama.',
            'Tujuan kami adalah membantu Anda sampai ke halaman kursus resmi secepat mungkin, lalu kembali belajar dengan fokus.',
          ],
        },
        {
          heading: 'Independen dan transparan',
          paragraphs: [
            'CourseHub adalah katalog independen dan tidak berafiliasi langsung dengan Udemy maupun Coursera. Semua kursus diklaim dan dipelajari melalui platform resmi masing-masing penyedia. Kami menjelaskan batasan ini secara terbuka di halaman Penyangkalan dan Kebijakan Privasi.',
          ],
          links: [
            { label: 'Baca Penyangkalan', href: '/disclaimer' },
            { label: 'Baca Kebijakan Privasi', href: '/privacy-policy' },
          ],
        },
      ],
    },
    'privacy-policy': {
      eyebrow: 'KEBIJAKAN PRIVASI',
      title: 'Kebijakan Privasi',
      intro:
        'Kebijakan Privasi ini menjelaskan bagaimana CourseHub (coursehub.web.id) menangani informasi saat Anda mengunjungi situs kami. Kami berusaha menjaga kebijakan ini sederhana, jujur, dan mudah dipahami.',
      sections: [
        {
          heading: 'Data pribadi yang tidak kami simpan',
          paragraphs: [
            'CourseHub tidak mewajibkan pendaftaran akun dan tidak menyimpan data pribadi sensitif pengguna. Kami tidak mengumpulkan kata sandi, nomor kartu kredit, nomor identitas, nomor telepon, atau data pembayaran apa pun. Semua proses pendaftaran kursus, penggunaan kupon, dan pembayaran (jika ada) dilakukan langsung di platform resmi Udemy atau Coursera.',
            'Preferensi tampilan seperti pilihan bahasa (ID/EN) dan mode terang/gelap disimpan hanya di penyimpanan lokal browser Anda (localStorage) dan tidak dikirim ke server kami.',
          ],
        },
        {
          heading: 'Cookie dan iklan pihak ketiga',
          paragraphs: [
            'CourseHub menggunakan layanan iklan pihak ketiga, termasuk Google AdSense, untuk menayangkan iklan yang relevan dan mendukung operasional situs. Google dan vendor pihak ketiga menggunakan cookie, termasuk cookie DoubleClick, untuk menayangkan iklan berdasarkan kunjungan Anda sebelumnya ke situs ini atau situs lain.',
            'Penggunaan cookie iklan memungkinkan Google dan mitranya menayangkan iklan yang disesuaikan dengan minat Anda. Anda dapat menonaktifkan iklan yang dipersonalisasi kapan saja melalui Pengaturan Iklan Google. Anda juga dapat mengelola atau menghapus cookie melalui pengaturan browser Anda; menonaktifkan cookie tidak menghalangi Anda membaca katalog kursus.',
          ],
          links: [
            {
              label: 'Buka Pengaturan Iklan Google (adssettings.google.com)',
              href: 'https://adssettings.google.com',
              external: true,
            },
            {
              label: 'Pelajari cara Google menggunakan cookie untuk iklan',
              href: 'https://policies.google.com/technologies/ads',
              external: true,
            },
          ],
        },
        {
          heading: 'Data teknis dan analitik',
          paragraphs: [
            'Seperti situs web pada umumnya, server kami dapat mencatat data teknis non-pribadi seperti alamat IP yang disamarkan, jenis browser, perangkat, halaman yang dikunjungi, dan waktu akses. Data ini hanya digunakan untuk menjaga keamanan, mencegah penyalahgunaan, dan meningkatkan performa situs.',
          ],
        },
        {
          heading: 'Tautan ke situs pihak ketiga',
          paragraphs: [
            'Katalog CourseHub berisi tautan ke Udemy, Coursera, dan layanan lain. Saat Anda membuka tautan tersebut, kebijakan privasi dan ketentuan layanan platform tujuan yang berlaku. Kami menyarankan Anda membaca kebijakan privasi Udemy dan Coursera sebelum mendaftar atau melakukan pembelian.',
          ],
        },
        {
          heading: 'Perubahan kebijakan dan kontak',
          paragraphs: [
            'Kebijakan Privasi ini dapat diperbarui sewaktu-waktu untuk menyesuaikan fitur situs atau ketentuan hukum yang berlaku. Perubahan akan ditampilkan di halaman ini. Jika Anda memiliki pertanyaan tentang privasi atau ingin meminta klarifikasi, silakan hubungi kami melalui halaman Kontak atau email resmi CourseHub.',
          ],
          links: [
            { label: 'Hubungi CourseHub', href: '/contact' },
            { label: `Email: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}` },
          ],
        },
      ],
    },
    contact: {
      eyebrow: 'KONTAK',
      title: 'Hubungi CourseHub',
      intro:
        'Punya pertanyaan, saran, atau menemukan tautan kursus dan kupon yang bermasalah? Tim CourseHub siap menerima pesan Anda melalui channel resmi berikut.',
      sections: [
        {
          heading: 'Channel Telegram resmi',
          paragraphs: [
            'Channel Telegram adalah cara tercepat untuk mendapatkan pengumuman kupon baru, pembaruan katalog, dan informasi penting lainnya. Anda juga dapat mengirim pesan atau melaporkan masalah melalui channel ini.',
          ],
          links: [
            {
              label: 'Gabung Channel Telegram CourseHub (t.me/coursehub_id)',
              href: TELEGRAM_CHANNEL_URL,
              external: true,
            },
          ],
        },
        {
          heading: 'Email kontak',
          paragraphs: [
            'Untuk pertanyaan yang lebih detail, kerja sama, atau laporan yang membutuhkan lampiran, kirim email ke alamat resmi CourseHub berikut:',
          ],
          links: [
            { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
          ],
        },
        {
          heading: 'Pelaporan tautan atau kupon bermasalah',
          paragraphs: [
            'Bantu kami menjaga katalog tetap akurat. Kirimkan laporan jika Anda menemukan salah satu kondisi berikut:',
          ],
          bullets: [
            'Kupon Udemy sudah berbayar, kedaluwarsa, atau kuotanya habis lebih cepat dari perkiraan.',
            'Tautan kursus atau kupon mengarah ke halaman yang salah atau tidak dapat dibuka.',
            'Informasi kursus (judul, instruktur, kategori, durasi, atau status gratis) tidak sesuai dengan halaman resmi.',
            'Permintaan koreksi atau penghapusan konten yang relevan dengan hak cipta atau merek dagang.',
          ],
        },
        {
          heading: 'Agar laporan cepat diproses',
          paragraphs: [
            'Sertakan judul kursus, tautan halaman CourseHub, platform (Udemy/Coursera), dan tangkapan layar bila memungkinkan. Kami biasanya meninjau laporan dalam 1-3 hari kerja dan akan memperbarui atau menandai entri terkait sesegera mungkin.',
          ],
        },
      ],
    },
    disclaimer: {
      eyebrow: 'PENYANGKALAN',
      title: 'Penyangkalan (Disclaimer)',
      intro:
        'Halaman ini menjelaskan batasan tanggung jawab dan hubungan antara CourseHub (coursehub.web.id) dengan platform kursus pihak ketiga yang ditautkan di situs kami.',
      sections: [
        {
          heading: 'Tidak berafiliasi langsung dengan Udemy atau Coursera',
          paragraphs: [
            'CourseHub adalah katalog independen yang mengkurasi informasi kursus gratis. CourseHub tidak berafiliasi langsung, tidak disponsori, tidak bermitra secara resmi, dan tidak didukung oleh Udemy maupun Coursera, kecuali dinyatakan secara tegas di halaman tertentu.',
            'Semua transaksi, pendaftaran kursus, penggunaan kupon, dan penerbitan sertifikat terjadi sepenuhnya di platform resmi Udemy atau Coursera sesuai ketentuan layanan masing-masing.',
          ],
        },
        {
          heading: 'Merek dagang milik masing-masing platform',
          paragraphs: [
            'Nama Udemy, Coursera, logo, nama kursus, materi pembelajaran, dan merek dagang lain yang muncul di CourseHub adalah milik masing-masing pemiliknya. Penggunaan nama dan logo tersebut hanya untuk identifikasi dan referensi agar pengguna mengetahui platform penyelenggara kursus, dan tidak menyiratkan dukungan atau kerja sama apa pun.',
          ],
        },
        {
          heading: 'Ketersediaan kupon, harga, dan kuota dapat berubah',
          paragraphs: [
            'Ketersediaan kupon gratis, harga, kuota klaim, dan masa berlaku kursus dapat berubah sewaktu-waktu oleh instruktur atau platform penyelenggara tanpa pemberitahuan sebelumnya. Meskipun CourseHub memvalidasi ulang data secara berkala, kami tidak dapat menjamin bahwa sebuah kupon masih gratis pada saat Anda membukanya.',
            'Selalu periksa kembali harga di halaman checkout dan pastikan tertulis Rp 0 atau Gratis sebelum menekan tombol daftar.',
          ],
        },
        {
          heading: 'Konten kursus dan hasil belajar',
          paragraphs: [
            'Seluruh materi kursus dibuat dan dikelola oleh instruktur atau institusi masing-masing, bukan oleh CourseHub. Kami tidak bertanggung jawab atas kualitas, kelengkapan, perubahan materi, ketersediaan sertifikat, atau hasil belajar yang Anda peroleh dari kursus yang ditautkan.',
          ],
        },
        {
          heading: 'Tautan eksternal dan batasan tanggung jawab',
          paragraphs: [
            'Tautan ke situs pihak ketiga disediakan untuk memudahkan Anda mengakses halaman resmi kursus. CourseHub tidak mengontrol dan tidak bertanggung jawab atas konten, kebijakan privasi, atau ketersediaan situs pihak ketiga tersebut.',
            'Semua informasi di CourseHub disediakan apa adanya untuk tujuan edukasi. Anda menggunakan informasi dan tautan di situs ini dengan kebijaksanaan sendiri serta tunduk pada syarat dan ketentuan platform tujuan.',
          ],
        },
      ],
    },
  },
  en: {
    about: {
      eyebrow: 'ABOUT US',
      title: 'About CourseHub',
      intro:
        'CourseHub (coursehub.web.id) is a free-course curation platform that gathers 100% free courses from Udemy and Coursera for learners in Indonesia. Our catalog is updated daily so you can always find active free coupons and classes.',
      sections: [
        {
          heading: 'Our mission',
          paragraphs: [
            'CourseHub started from a simple need: finding genuinely free, high-quality online courses is often confusing because coupons run out quickly, links are scattered everywhere, and quota information is hard to track. We organize that process into one easy-to-browse catalog.',
            'We believe learning a new skill should not always be expensive. Through careful curation, students and professionals in Indonesia can take advantage of official promotional coupons from Udemy instructors and free Coursera access without paying enrollment fees.',
          ],
        },
        {
          heading: 'How curation works',
          bullets: [
            'Udemy coupons are automatically scanned and re-verified every 15 minutes to check whether codes are still active and quota remains available.',
            'The free Coursera catalog is updated every 8 hours by browsing classes available in Audit mode or full free access.',
            'Every entry shows the category, difficulty level, language, duration, student count, and coupon status so you can judge relevance before opening the original platform.',
            'Expired or sold-out coupons are marked automatically so you do not waste time trying inactive codes.',
          ],
        },
        {
          heading: 'Benefits for students and professionals',
          bullets: [
            'Save money: discover premium courses that instructors are sharing for free without needing a subscription.',
            'Save time: use search, platform filters, and categories to find relevant topics in seconds.',
            'Lifetime learning access: Udemy courses successfully claimed with a free coupon stay permanently in your learning account.',
            'Flexible for all levels: beginner to advanced courses across IT, design, business, finance, office productivity, health, and languages.',
          ],
        },
        {
          heading: 'Commitment to a clean learning experience',
          paragraphs: [
            'We are committed to keeping CourseHub comfortable to use. The catalog is designed without blocking pop-ups, without ad windows covering the claim button, and without unnecessary steps before you can view course details. Ads shown on the site help cover operating costs and are always separated from the main content.',
            'Our goal is to get you to the official course page as quickly as possible, so you can return to focused learning.',
          ],
        },
        {
          heading: 'Independent and transparent',
          paragraphs: [
            'CourseHub is an independent catalog and is not directly affiliated with Udemy or Coursera. All courses are claimed and studied through each provider official platform. We explain these limitations openly on our Disclaimer and Privacy Policy pages.',
          ],
          links: [
            { label: 'Read the Disclaimer', href: '/disclaimer' },
            { label: 'Read the Privacy Policy', href: '/privacy-policy' },
          ],
        },
      ],
    },
    'privacy-policy': {
      eyebrow: 'PRIVACY POLICY',
      title: 'Privacy Policy',
      intro:
        'This Privacy Policy explains how CourseHub (coursehub.web.id) handles information when you visit our site. We aim to keep this policy simple, honest, and easy to understand.',
      sections: [
        {
          heading: 'Personal data we do not store',
          paragraphs: [
            'CourseHub does not require account registration and does not store sensitive personal data. We do not collect passwords, credit card numbers, national ID numbers, phone numbers, or any payment data. All course enrollment, coupon redemption, and payments (if any) happen directly on the official Udemy or Coursera platforms.',
            'Display preferences such as language (ID/EN) and light/dark mode are stored only in your browser local storage (localStorage) and are not sent to our servers.',
          ],
        },
        {
          heading: 'Third-party cookies and advertising',
          paragraphs: [
            'CourseHub uses third-party advertising services, including Google AdSense, to display relevant ads and support site operations. Google and third-party vendors use cookies, including DoubleClick cookies, to serve ads based on your prior visits to this or other websites.',
            'Advertising cookies allow Google and its partners to serve ads tailored to your interests. You can disable personalized advertising at any time through Google Ads Settings. You can also manage or delete cookies in your browser settings; disabling cookies does not prevent you from reading the course catalog.',
          ],
          links: [
            {
              label: 'Open Google Ads Settings (adssettings.google.com)',
              href: 'https://adssettings.google.com',
              external: true,
            },
            {
              label: 'Learn how Google uses cookies for advertising',
              href: 'https://policies.google.com/technologies/ads',
              external: true,
            },
          ],
        },
        {
          heading: 'Technical and analytics data',
          paragraphs: [
            'Like most websites, our servers may record non-personal technical data such as anonymized IP addresses, browser type, device, pages visited, and access time. This data is used only to maintain security, prevent abuse, and improve site performance.',
          ],
        },
        {
          heading: 'Links to third-party sites',
          paragraphs: [
            'The CourseHub catalog contains links to Udemy, Coursera, and other services. When you open those links, the destination platform privacy policy and terms of service apply. We recommend reading the Udemy and Coursera privacy policies before enrolling or making a purchase.',
          ],
        },
        {
          heading: 'Policy changes and contact',
          paragraphs: [
            'This Privacy Policy may be updated from time to time to reflect site features or applicable legal requirements. Changes will be shown on this page. If you have privacy questions or need clarification, please contact us through the Contact page or the official CourseHub email.',
          ],
          links: [
            { label: 'Contact CourseHub', href: '/contact' },
            { label: `Email: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}` },
          ],
        },
      ],
    },
    contact: {
      eyebrow: 'CONTACT',
      title: 'Contact CourseHub',
      intro:
        'Have a question, suggestion, or found a broken course link or coupon? The CourseHub team is ready to receive your message through the following official channels.',
      sections: [
        {
          heading: 'Official Telegram channel',
          paragraphs: [
            'The Telegram channel is the fastest way to get announcements about new coupons, catalog updates, and other important information. You can also send messages or report issues through this channel.',
          ],
          links: [
            {
              label: 'Join the CourseHub Telegram Channel (t.me/coursehub_id)',
              href: TELEGRAM_CHANNEL_URL,
              external: true,
            },
          ],
        },
        {
          heading: 'Contact email',
          paragraphs: [
            'For more detailed questions, partnerships, or reports that need attachments, send an email to the official CourseHub address below:',
          ],
          links: [
            { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
          ],
        },
        {
          heading: 'Reporting broken links or coupons',
          paragraphs: [
            'Help us keep the catalog accurate. Send a report if you encounter any of the following:',
          ],
          bullets: [
            'A Udemy coupon is already paid, expired, or sold out faster than expected.',
            'A course or coupon link points to the wrong page or cannot be opened.',
            'Course information (title, instructor, category, duration, or free status) does not match the official page.',
            'A correction or takedown request related to copyright or trademarks.',
          ],
        },
        {
          heading: 'Helping us process reports quickly',
          paragraphs: [
            'Include the course title, the CourseHub page link, the platform (Udemy/Coursera), and a screenshot if possible. We usually review reports within 1-3 business days and will update or flag the relevant entry as soon as possible.',
          ],
        },
      ],
    },
    disclaimer: {
      eyebrow: 'DISCLAIMER',
      title: 'Disclaimer',
      intro:
        'This page explains the limitations of liability and the relationship between CourseHub (coursehub.web.id) and the third-party course platforms linked on our site.',
      sections: [
        {
          heading: 'Not directly affiliated with Udemy or Coursera',
          paragraphs: [
            'CourseHub is an independent catalog that curates free course information. CourseHub is not directly affiliated with, sponsored by, officially partnered with, or endorsed by Udemy or Coursera, unless explicitly stated on a specific page.',
            'All transactions, course enrollments, coupon usage, and certificate issuance take place entirely on the official Udemy or Coursera platforms under their respective terms of service.',
          ],
        },
        {
          heading: 'Trademarks belong to their respective platforms',
          paragraphs: [
            'The names Udemy and Coursera, their logos, course names, learning materials, and other trademarks appearing on CourseHub are the property of their respective owners. These names and logos are used only for identification and reference so users know the course provider, and do not imply any endorsement or partnership.',
          ],
        },
        {
          heading: 'Coupon availability, prices, and quotas can change',
          paragraphs: [
            'Free coupon availability, prices, redemption quotas, and course validity periods can change at any time by instructors or hosting platforms without prior notice. Although CourseHub re-validates data regularly, we cannot guarantee that a coupon is still free when you open it.',
            'Always double-check the price on the checkout page and make sure it shows Rp 0 or Free before clicking enroll.',
          ],
        },
        {
          heading: 'Course content and learning outcomes',
          paragraphs: [
            'All course materials are created and managed by their respective instructors or institutions, not by CourseHub. We are not responsible for the quality, completeness, content changes, certificate availability, or learning outcomes you obtain from linked courses.',
          ],
        },
        {
          heading: 'External links and limitation of liability',
          paragraphs: [
            'Links to third-party sites are provided to make it easier for you to access official course pages. CourseHub does not control and is not responsible for the content, privacy policies, or availability of those third-party sites.',
            'All information on CourseHub is provided as is for educational purposes. You use the information and links on this site at your own discretion and subject to the destination platform terms and conditions.',
          ],
        },
      ],
    },
  },
};
