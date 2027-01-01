import type { Lang } from '@/lib/i18n';

export type GuideBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export type GuideContent = {
  title: string;
  excerpt: string;
  category: string;
  readingTime: string;
  blocks: GuideBlock[];
};

export type Guide = {
  slug: string;
  updatedAt: string;
  content: Record<Lang, GuideContent>;
};

const UPDATED_AT = '2027-01-01';

export const GUIDES: Guide[] = [
  {
    slug: 'cara-klaim-kupon-udemy',
    updatedAt: UPDATED_AT,
    content: {
      id: {
        title: 'Kenapa Kupon Udemy Cepat Habis & Tips Klaim Sebelum Sold Out',
        excerpt:
          'Kupon Udemy 100% gratis dibatasi kuota dan waktu. Pahami cara kerja kupon instruktur dan ikuti langkah praktis agar tidak kehabisan slot.',
        category: 'Tips Kupon',
        readingTime: '4 menit baca',
        blocks: [
          {
            type: 'paragraph',
            text: 'Kupon kursus Udemy gratis sering kali hilang dalam hitungan menit. Banyak orang mengira kupon tersebut palsu atau sengaja dibuat untuk menarik klik, padahal penyebab utamanya jauh lebih sederhana: setiap kupon promosi memiliki batas kuota dan masa berlaku yang ditentukan langsung oleh instruktur. Jika Anda memahami cara kerjanya, peluang mendapatkan kursus sebelum habis akan jauh lebih besar.',
          },
          { type: 'heading', text: 'Mengapa kupon gratis cepat habis?' },
          {
            type: 'paragraph',
            text: 'Udemy menyediakan fitur kupon resmi bagi instruktur untuk membagikan kursus mereka secara gratis dalam periode tertentu. Instruktur biasanya menetapkan kuota antara 100 hingga 1.000 klaim pertama, atau membatasi kupon sampai tanggal tertentu. Ketika kuota terpenuhi, sistem Udemy otomatis menonaktifkan kupon dan mengembalikan harga normal tanpa pemberitahuan tambahan.',
          },
          {
            type: 'paragraph',
            text: 'Selain kuota, ada beberapa faktor lain yang membuat kupon cepat lenyap. Kupon sering dibagikan bersamaan di grup Telegram, media sosial, dan situs kupon, sehingga ribuan orang membuka tautan yang sama pada saat yang hampir sama. Kupon juga bisa dicabut lebih awal oleh instruktur jika target pendaftar sudah tercapai atau jika kursus sedang diperbarui.',
          },
          { type: 'heading', text: 'Tips agar berhasil klaim sebelum sold out' },
          {
            type: 'list',
            items: [
              'Klaim secepatnya setelah kupon muncul. Jangan menunda sampai besok karena kuota bisa habis dalam hitungan jam.',
              'Salin kode kupon terlebih dahulu, lalu buka halaman resmi Udemy melalui tombol yang tersedia di CourseHub.',
              'Masuk ke akun Udemy sebelum membuka tautan kursus agar proses checkout tidak terputus saat verifikasi akun.',
              'Periksa kembali apakah kolom kupon sudah terisi dan harga berubah menjadi Rp 0 sebelum menekan tombol daftar.',
              'Ikuti Channel Telegram CourseHub untuk mendapatkan notifikasi kupon baru lebih cepat sebelum tampil di katalog umum.',
            ],
          },
          { type: 'heading', text: 'Kebiasaan yang membuat klaim gagal' },
          {
            type: 'paragraph',
            text: 'Kesalahan paling umum adalah membuka tautan kursus, melihat harga masih normal, lalu langsung menutup halaman tanpa menempelkan kode kupon. Pada halaman Udemy, kode harus dimasukkan atau diterapkan agar diskon 100% terbaca. Kesalahan lain adalah menggunakan tautan lama dari grup lain yang kuponnya sudah kedaluwarsa, atau mendaftar saat belum login sehingga kupon terpakai di sesi yang salah.',
          },
          {
            type: 'paragraph',
            text: 'Jika harga sudah kembali berbayar, jangan memaksakan diri membayar. Tandai kursus tersebut sebagai kedaluwarsa dan cari alternatif lain di katalog CourseHub. Kupon baru muncul setiap hari untuk berbagai topik, mulai dari pemrograman, desain, bisnis, hingga produktivitas. Setelah berhasil klaim, kursus akan tersimpan permanen di akun Udemy Anda dan dapat diakses kapan pun tanpa biaya tambahan, termasuk pembaruan materi yang dibagikan instruktur di kemudian hari.',
          },
        ],
      },
      en: {
        title: 'Why Udemy Coupons Sell Out Fast & Tips to Claim Before They Are Gone',
        excerpt:
          'Free 100% Udemy coupons have limited quotas and expiry dates. Understand how instructor coupons work and follow practical steps to secure a slot.',
        category: 'Coupon Tips',
        readingTime: '4 min read',
        blocks: [
          {
            type: 'paragraph',
            text: 'Free Udemy course coupons often disappear within minutes. Many people assume the coupons are fake or created only to attract clicks, but the real reason is much simpler: every promotional coupon has a redemption quota and expiry window set directly by the instructor. Once you understand how they work, your chances of claiming a course before it sells out improve significantly.',
          },
          { type: 'heading', text: 'Why free coupons run out so quickly' },
          {
            type: 'paragraph',
            text: 'Udemy provides official coupon tools that let instructors share their courses for free during a chosen period. Instructors usually set a quota between the first 100 and 1,000 enrollments, or limit the coupon to a specific date. When the quota is filled, Udemy automatically deactivates the coupon and restores the regular price without extra notice.',
          },
          {
            type: 'paragraph',
            text: 'Quota is not the only factor. Coupons are often shared at the same time across Telegram channels, social media, and coupon sites, so thousands of people open the same link almost simultaneously. An instructor may also revoke a coupon early when the enrollment target is reached or when the course is being updated.',
          },
          { type: 'heading', text: 'Practical tips to claim before sold out' },
          {
            type: 'list',
            items: [
              'Claim as soon as a coupon appears. Do not wait until tomorrow, because a quota can be exhausted within hours.',
              'Copy the coupon code first, then open the official Udemy page through the button on CourseHub.',
              'Sign in to your Udemy account before opening the course link so checkout is not interrupted by account verification.',
              'Double-check that the coupon field is filled and the price shows Rp 0 or Free before clicking enroll.',
              'Follow the CourseHub Telegram Channel to receive new coupon alerts earlier than the public catalog.',
            ],
          },
          { type: 'heading', text: 'Common mistakes that cause a failed claim' },
          {
            type: 'paragraph',
            text: 'The most common mistake is opening the course page, seeing the regular price, and closing it without applying the coupon code. On Udemy, the code must be entered or applied before the 100% discount appears. Another mistake is using old links from other groups whose coupons have already expired, or enrolling while signed out so the coupon is applied to the wrong session.',
          },
          {
            type: 'paragraph',
            text: 'If the price has returned to paid, do not force yourself to buy it. Mark the course as expired and look for another option in the CourseHub catalog. Fresh coupons appear every day across programming, design, business, and productivity topics. Once claimed successfully, the course stays permanently in your Udemy account and remains accessible at no extra cost.',
          },
        ],
      },
    },
  },
  {
    slug: 'sertifikat-gratis-coursera',
    updatedAt: UPDATED_AT,
    content: {
      id: {
        title: 'Cara Dapat Sertifikat Gratis di Coursera (Audit Mode vs Financial Aid)',
        excerpt:
          'Pahami perbedaan Audit Mode dan Financial Aid di Coursera, kapan sertifikat gratis bisa didapat, dan strategi mengajukan bantuan biaya dengan benar.',
        category: 'Coursera',
        readingTime: '5 menit baca',
        blocks: [
          {
            type: 'paragraph',
            text: 'Coursera menawarkan banyak kursus dari universitas dan perusahaan ternama yang bisa diikuti tanpa biaya. Namun ada satu hal yang sering membingungkan: apakah kursus gratis juga mendapatkan sertifikat? Jawabannya bergantung pada jenis akses yang Anda gunakan. Memahami perbedaan Audit Mode dan Financial Aid akan membantu Anda memilih jalur yang paling sesuai dengan tujuan belajar.',
          },
          { type: 'heading', text: 'Apa itu Audit Mode?' },
          {
            type: 'paragraph',
            text: 'Audit Mode adalah akses gratis untuk menonton sebagian besar video pembelajaran dan membaca materi kursus. Anda tidak perlu kartu kredit, tidak perlu mengajukan aplikasi, dan bisa langsung mulai belajar. Kekurangannya, tugas yang dinilai dan sertifikat penyelesaian umumnya tidak tersedia dalam mode ini. Beberapa kursus juga membatasi akses ke kuis tertentu atau memperbarui materi yang hanya terbuka bagi pembayar.',
          },
          {
            type: 'paragraph',
            text: 'Audit Mode cocok jika Anda ingin menambah wawasan, mencoba topik baru, atau menilai apakah kursus tersebut layak dilanjutkan. Di CourseHub, kursus Coursera dengan akses mode Audit ditandai sebagai Gratis Terbatas agar Anda tahu sejak awal apa yang didapat.',
          },
          { type: 'heading', text: 'Apa itu Financial Aid?' },
          {
            type: 'paragraph',
            text: 'Financial Aid atau bantuan biaya adalah program Coursera untuk pelajar yang tidak mampu membayar biaya sertifikat. Jika disetujui, Anda bisa mengikuti kursus secara penuh, mengerjakan tugas, dan mendapatkan sertifikat tanpa membayar. Pengajuan dilakukan langsung di halaman kursus melalui formulir yang menanyakan latar belakang pendidikan, tujuan belajar, dan alasan membutuhkan bantuan.',
          },
          {
            type: 'paragraph',
            text: 'Proses peninjauan biasanya membutuhkan waktu sekitar 15 hari, meskipun bisa lebih cepat atau lebih lama. Bantuan ini tidak tersedia untuk semua program dan kebijakan dapat berbeda di setiap wilayah, jadi periksa ketersediaannya di halaman resmi kursus sebelum mendaftar.',
          },
          { type: 'heading', text: 'Strategi mendapatkan sertifikat tanpa biaya' },
          {
            type: 'list',
            items: [
              'Cek label akses pada halaman detail kursus CourseHub: Gratis Penuh berarti materi dan sertifikat dapat diakses gratis, sedangkan Gratis Terbatas umumnya mode Audit.',
              'Jika Anda membutuhkan sertifikat untuk CV, ajukan Financial Aid lebih awal karena prosesnya tidak instan.',
              'Tulis alasan pengajuan secara jujur dan spesifik: jelaskan karier atau proyek nyata yang akan dibantu oleh kursus tersebut.',
              'Selesaikan semua tugas dan kuis tepat waktu setelah bantuan disetujui agar akses dan sertifikat tidak kedaluwarsa.',
              'Manfaatkan masa uji coba gratis Coursera Plus hanya jika Anda yakin bisa menyelesaikan beberapa kursus dalam periode tersebut dan ingat untuk membatalkan sebelum ditagih.',
            ],
          },
          { type: 'heading', text: 'Apakah sertifikat Coursera berguna untuk CV?' },
          {
            type: 'paragraph',
            text: 'Sertifikat Coursera mencantumkan nama kursus, institusi penyelenggara, dan tanggal penyelesaian, sehingga cukup berguna untuk menunjukkan inisiatif belajar. Yang lebih penting sebenarnya adalah portofolio dan keterampilan yang Anda kuasai. Gunakan sertifikat sebagai pelengkap, bukan satu-satunya bukti kemampuan. Jika Anda perlu memilih kursus gratis terlebih dahulu, mulailah dari Audit Mode, lalu tentukan apakah sertifikat benar-benar dibutuhkan sebelum mengajukan bantuan biaya.',
          },
        ],
      },
      en: {
        title: 'How to Get a Free Coursera Certificate (Audit Mode vs Financial Aid)',
        excerpt:
          'Understand the difference between Coursera Audit Mode and Financial Aid, when free certificates are available, and how to submit a strong aid application.',
        category: 'Coursera',
        readingTime: '5 min read',
        blocks: [
          {
            type: 'paragraph',
            text: 'Coursera offers many courses from well-known universities and companies that you can take without paying. However, one question often causes confusion: do free courses include a certificate? The answer depends on the type of access you use. Understanding the difference between Audit Mode and Financial Aid helps you choose the path that fits your learning goal.',
          },
          { type: 'heading', text: 'What is Audit Mode?' },
          {
            type: 'paragraph',
            text: 'Audit Mode is free access that lets you watch most lecture videos and read course materials. You do not need a credit card or an application, and you can start learning immediately. The trade-off is that graded assignments and completion certificates are generally unavailable in this mode. Some courses also restrict certain quizzes or keep updated materials available only to paying learners.',
          },
          {
            type: 'paragraph',
            text: 'Audit Mode is ideal if you want to explore a topic, try something new, or decide whether a course is worth continuing. On CourseHub, Coursera courses with Audit access are marked as Limited Free so you know from the start what is included.',
          },
          { type: 'heading', text: 'What is Financial Aid?' },
          {
            type: 'paragraph',
            text: 'Financial Aid is a Coursera program for learners who cannot afford the certificate fee. If approved, you can complete the course in full, submit assignments, and earn a certificate without paying. You apply directly on the course page through a form that asks about your education background, learning goals, and why you need financial support.',
          },
          {
            type: 'paragraph',
            text: 'Review usually takes around 15 days, though it can be faster or slower. Aid is not available for every program, and policies may differ by region, so check availability on the official course page before relying on it.',
          },
          { type: 'heading', text: 'Strategies to earn a certificate without paying' },
          {
            type: 'list',
            items: [
              'Check the access label on the CourseHub detail page: Full Free means materials and the certificate are accessible for free, while Limited Free usually means Audit Mode.',
              'If you need a certificate for your CV, submit the Financial Aid application early because approval is not instant.',
              'Write an honest, specific application: explain the real career step or project that the course will support.',
              'Complete every assignment and quiz on time after approval so your access and certificate do not expire.',
              'Only use a Coursera Plus free trial if you are confident you can finish several courses within the period, and remember to cancel before the billing date.',
            ],
          },
          { type: 'heading', text: 'Is a Coursera certificate useful for a CV?' },
          {
            type: 'paragraph',
            text: 'A Coursera certificate lists the course name, issuing institution, and completion date, so it is useful for showing initiative. What matters more is the portfolio and skills you actually build. Treat certificates as a complement, not the only proof of ability. If you are still choosing a free course, start with Audit Mode, then decide whether a certificate is truly necessary before applying for financial aid.',
          },
        ],
      },
    },
  },
  {
    slug: 'roadmap-belajar-python',
    updatedAt: UPDATED_AT,
    content: {
      id: {
        title: 'Roadmap Belajar Python dari Nol untuk Pemula (Kursus Gratis)',
        excerpt:
          'Urutan belajar Python yang realistis untuk pemula: dasar sintaks, latihan proyek kecil, struktur data, hingga kursus gratis yang bisa diikuti.',
        category: 'Roadmap Belajar',
        readingTime: '5 menit baca',
        blocks: [
          {
            type: 'paragraph',
            text: 'Python adalah salah satu bahasa pemrograman paling ramah untuk pemula karena sintaksnya mudah dibaca dan banyak dipakai di berbagai bidang, mulai dari web development, analisis data, otomasi, hingga kecerdasan buatan. Masalahnya, pemula sering bingung harus mulai dari mana karena terlalu banyak tutorial gratis yang tersedia. Roadmap berikut membagi proses belajar menjadi tahapan yang jelas agar Anda bisa maju secara bertahap tanpa merasa kewalahan.',
          },
          { type: 'heading', text: 'Tahap 1: Dasar Python dan cara berpikir program' },
          {
            type: 'paragraph',
            text: 'Mulailah dengan memahami variabel, tipe data, kondisi, perulangan, fungsi, dan cara membaca pesan error. Jangan hanya menonton video; ketik sendiri setiap contoh kode dan coba ubah sedikit demi sedikit untuk melihat apa yang terjadi. Target tahap ini bukan menghafal sintaks, melainkan nyaman menulis program kecil yang bisa menerima input dan menampilkan output.',
          },
          { type: 'heading', text: 'Tahap 2: Struktur data dan manipulasi file' },
          {
            type: 'paragraph',
            text: 'Setelah dasar terasa familiar, pelajari list, dictionary, tuple, set, serta operasi string. Lanjutkan dengan membaca dan menulis file teks atau CSV. Kemampuan ini penting karena banyak pekerjaan nyata berkaitan dengan mengolah data sederhana, seperti merapikan daftar belanja, menghitung statistik dari file, atau membuat laporan otomatis.',
          },
          { type: 'heading', text: 'Tahap 3: Proyek kecil untuk membangun portofolio' },
          {
            type: 'list',
            items: [
              'Program pencatat keuangan sederhana yang menyimpan data ke file CSV.',
              'Skrip otomatis untuk mengganti nama banyak file atau merapikan folder kerja.',
              'Aplikasi kuis interaktif di terminal dengan skor dan bank soal.',
              'Web scraper sederhana untuk mengambil informasi publik yang diizinkan.',
              'Dashboard kecil yang membaca data CSV dan menampilkan ringkasan dengan pustaka seperti pandas.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Kerjakan satu proyek sampai selesai sebelum pindah ke proyek berikutnya. Proyek yang selesai, sekecil apa pun, lebih berharga daripada lima kursus yang tertunda. Simpan kode di repositori publik dan tulis catatan singkat tentang apa yang Anda pelajari dari setiap proyek.',
          },
          { type: 'heading', text: 'Tahap 4: Pilih jalur spesialisasi' },
          {
            type: 'paragraph',
            text: 'Setelah nyaman dengan dasar, pilih satu jalur sesuai minat. Jika tertarik pada data, pelajari pandas, visualisasi, dan SQL. Jika tertarik web, pelajari framework seperti Flask atau Django. Jika tertarik otomasi, perdalam pustaka requests, BeautifulSoup, dan scheduling. Fokus pada satu jalur selama beberapa bulan akan lebih efektif daripada berpindah topik setiap minggu.',
          },
          { type: 'heading', text: 'Cara memanfaatkan kursus gratis di CourseHub' },
          {
            type: 'paragraph',
            text: 'Gunakan katalog CourseHub untuk menemukan kursus Python gratis dari Udemy dan Coursera. Pilih satu kursus dasar yang lengkap, selesaikan sampai akhir, lalu praktikkan dengan proyek sendiri. Untuk kursus Udemy, klaim kupon sebelum kuota habis; untuk Coursera, Anda bisa mulai dengan mode Audit. Konsistensi 30 hingga 60 menit setiap hari biasanya lebih efektif daripada belajar maraton sekali seminggu. Setelah tiga bulan, Anda akan memiliki dasar yang kuat dan beberapa proyek nyata untuk ditunjukkan kepada perekrut atau klien.',
          },
        ],
      },
      en: {
        title: 'Python Learning Roadmap from Zero for Beginners (Free Courses)',
        excerpt:
          'A realistic Python learning order for beginners: syntax basics, small projects, data structures, and free courses you can follow step by step.',
        category: 'Learning Roadmap',
        readingTime: '5 min read',
        blocks: [
          {
            type: 'paragraph',
            text: 'Python is one of the friendliest programming languages for beginners because its syntax is readable and it is used across many fields, from web development and data analysis to automation and artificial intelligence. The problem is that beginners often do not know where to start because there are too many free tutorials. This roadmap breaks the process into clear stages so you can progress step by step without feeling overwhelmed.',
          },
          { type: 'heading', text: 'Stage 1: Python basics and computational thinking' },
          {
            type: 'paragraph',
            text: 'Start by understanding variables, data types, conditions, loops, functions, and how to read error messages. Do not only watch videos; type every example yourself and change it slightly to see what happens. The goal of this stage is not memorizing syntax, but becoming comfortable writing small programs that take input and produce output.',
          },
          { type: 'heading', text: 'Stage 2: Data structures and file handling' },
          {
            type: 'paragraph',
            text: 'Once the basics feel familiar, learn lists, dictionaries, tuples, sets, and string operations. Then practice reading and writing text or CSV files. These skills matter because many real tasks involve processing simple data, such as cleaning a shopping list, calculating statistics from a file, or generating automated reports.',
          },
          { type: 'heading', text: 'Stage 3: Small projects to build a portfolio' },
          {
            type: 'list',
            items: [
              'A simple expense tracker that saves records to a CSV file.',
              'An automation script that renames many files or organizes a work folder.',
              'An interactive terminal quiz app with scores and a question bank.',
              'A simple web scraper that collects publicly allowed information.',
              'A small dashboard that reads CSV data and shows summaries using a library such as pandas.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Finish one project before moving to the next. A completed project, however small, is more valuable than five unfinished courses. Store your code in a public repository and write a short note about what you learned from each project.',
          },
          { type: 'heading', text: 'Stage 4: Choose a specialization path' },
          {
            type: 'paragraph',
            text: 'After you are comfortable with the basics, pick one path that matches your interest. For data, learn pandas, visualization, and SQL. For web development, learn a framework such as Flask or Django. For automation, go deeper into requests, BeautifulSoup, and scheduling. Focusing on one path for several months is more effective than switching topics every week.',
          },
          { type: 'heading', text: 'How to use free courses on CourseHub' },
          {
            type: 'paragraph',
            text: 'Use the CourseHub catalog to find free Python courses from Udemy and Coursera. Pick one complete beginner course, finish it, and reinforce it with your own projects. For Udemy courses, claim the coupon before the quota runs out; for Coursera, you can start in Audit Mode. A consistent 30 to 60 minutes per day is usually more effective than one weekly marathon session. After three months, you will have a solid foundation and several real projects to show recruiters or clients.',
          },
        ],
      },
    },
  },
  {
    slug: 'udemy-vs-coursera-gratis',
    updatedAt: UPDATED_AT,
    content: {
      id: {
        title: 'Perbedaan Kursus Gratis di Udemy dan Coursera: Mana yang Cocok?',
        excerpt:
          'Bandingkan model gratis Udemy dan Coursera dari sisi kupon, sertifikat, akses materi, dan fleksibilitas belajar agar tidak salah pilih platform.',
        category: 'Perbandingan',
        readingTime: '5 menit baca',
        blocks: [
          {
            type: 'paragraph',
            text: 'Udemy dan Coursera sama-sama menyediakan kursus online gratis, tetapi cara kerjanya cukup berbeda. Udemy bergantung pada kupon promosi dari instruktur, sedangkan Coursera lebih sering membuka akses gratis melalui mode Audit atau program bantuan biaya. Memilih platform yang tepat akan menghemat waktu dan membuat pengalaman belajar lebih sesuai dengan kebutuhan Anda.',
          },
          { type: 'heading', text: 'Model gratis di Udemy: kupon 100% dari instruktur' },
          {
            type: 'paragraph',
            text: 'Di Udemy, kursus gratis biasanya tersedia melalui kode kupon 100% off yang dibagikan instruktur. Kuota kupon terbatas dan bisa habis kapan saja. Setelah berhasil diklaim, kursus masuk ke pustaka akun Anda secara permanen, termasuk akses ke pembaruan materi di masa depan. Sertifikat penyelesaian juga tersedia untuk kursus video, kecuali kategori Practice Test.',
          },
          {
            type: 'paragraph',
            text: 'Kelebihan Udemy adalah materi yang praktis dan langsung bisa diterapkan, durasi yang cukup panjang, serta akses seumur hidup setelah klaim. Kekurangannya, Anda harus bergerak cepat sebelum kupon habis dan kualitas kursus sangat bervariasi karena dibuat oleh instruktur independen.',
          },
          { type: 'heading', text: 'Model gratis di Coursera: Audit dan Financial Aid' },
          {
            type: 'paragraph',
            text: 'Di Coursera, kursus gratis umumnya dapat diikuti dalam Audit Mode. Anda bisa menonton video dan membaca materi tanpa kartu kredit, tetapi tugas bernilai dan sertifikat biasanya tidak tersedia. Jika membutuhkan sertifikat, Anda bisa mengajukan Financial Aid dan menunggu peninjauan sebelum mulai belajar penuh.',
          },
          {
            type: 'paragraph',
            text: 'Kekuatan Coursera terletak pada kredibilitas institusi, struktur kurikulum yang rapi, dan kualitas materi yang konsisten. Kekurangannya, akses Audit dibatasi, tenggat tugas dapat membuat proses belajar kurang fleksibel, dan persetujuan Financial Aid tidak langsung.',
          },
          { type: 'heading', text: 'Perbandingan singkat' },
          {
            type: 'list',
            items: [
              'Cara akses: Udemy memakai kupon 100% gratis; Coursera memakai Audit Mode atau Financial Aid.',
              'Sertifikat: Udemy tersedia untuk kursus video; Coursera umumnya memerlukan akses penuh atau bantuan biaya.',
              'Masa akses: Udemy seumur hidup setelah klaim; Coursera mengikuti ketentuan kursus dan mode akses.',
              'Fleksibilitas jadwal: Udemy lebih longgar; Coursera sering memakai tenggat mingguan.',
              'Kualitas: Udemy bervariasi dan praktis; Coursera lebih terstruktur dengan institusi ternama.',
            ],
          },
          { type: 'heading', text: 'Mana yang sebaiknya dipilih?' },
          {
            type: 'paragraph',
            text: 'Pilih Udemy jika Anda ingin kursus praktis, akses permanen, dan tidak keberatan mengklaim kupon dengan cepat. Pilih Coursera jika Anda menghargai kurikulum terstruktur dari universitas atau perusahaan besar dan siap mengikuti tenggat atau mengajukan bantuan biaya. Untuk hasil terbaik, kombinasikan keduanya: gunakan kursus Udemy untuk keterampilan praktis yang ingin langsung dipakai, dan Coursera untuk memperdalam fondasi teori atau topik yang membutuhkan kredibilitas institusi. Keduanya bisa ditemukan setiap hari di katalog CourseHub.',
          },
        ],
      },
      en: {
        title: 'Udemy vs Coursera Free Courses: Which One Fits You?',
        excerpt:
          'Compare how Udemy and Coursera offer free learning in terms of coupons, certificates, material access, and schedule flexibility before choosing a platform.',
        category: 'Comparison',
        readingTime: '5 min read',
        blocks: [
          {
            type: 'paragraph',
            text: 'Udemy and Coursera both offer free online courses, but they work quite differently. Udemy relies on promotional coupons from instructors, while Coursera more often provides free access through Audit Mode or financial aid. Choosing the right platform saves time and makes your learning experience better suited to your needs.',
          },
          { type: 'heading', text: 'Udemy free model: 100% instructor coupons' },
          {
            type: 'paragraph',
            text: 'On Udemy, free courses are usually available through 100% off coupon codes shared by instructors. Coupon quotas are limited and can run out at any time. Once claimed, the course stays permanently in your account library, including access to future material updates. A certificate of completion is also available for video courses, except the Practice Test category.',
          },
          {
            type: 'paragraph',
            text: 'Udemy strengths are practical, immediately applicable content, substantial course length, and lifetime access after claiming. The downside is that you must act quickly before coupons expire, and quality varies widely because courses are created by independent instructors.',
          },
          { type: 'heading', text: 'Coursera free model: Audit and Financial Aid' },
          {
            type: 'paragraph',
            text: 'On Coursera, free courses are generally available in Audit Mode. You can watch videos and read materials without a credit card, but graded assignments and certificates are usually unavailable. If you need a certificate, you can apply for Financial Aid and wait for review before starting the full course.',
          },
          {
            type: 'paragraph',
            text: 'Coursera strengths are institutional credibility, well-structured curricula, and consistent material quality. The downsides are limited Audit access, assignment deadlines that can reduce flexibility, and Financial Aid approval that is not instant.',
          },
          { type: 'heading', text: 'Quick comparison' },
          {
            type: 'list',
            items: [
              'Access method: Udemy uses 100% free coupons; Coursera uses Audit Mode or Financial Aid.',
              'Certificate: Udemy provides it for video courses; Coursera usually requires full access or financial aid.',
              'Access period: Udemy is lifetime after claiming; Coursera follows the course and access mode terms.',
              'Schedule flexibility: Udemy is more flexible; Coursera often uses weekly deadlines.',
              'Quality: Udemy is variable and practical; Coursera is more structured with recognized institutions.',
            ],
          },
          { type: 'heading', text: 'Which one should you choose?' },
          {
            type: 'paragraph',
            text: 'Choose Udemy if you want practical courses, permanent access, and do not mind claiming coupons quickly. Choose Coursera if you value structured curricula from universities or major companies and are ready to follow deadlines or apply for financial aid. For the best results, combine both: use Udemy for practical skills you want to apply immediately, and Coursera to deepen theoretical foundations or topics that benefit from institutional credibility. Both are available every day in the CourseHub catalog.',
          },
        ],
      },
    },
  },
  {
    slug: 'tips-memilih-kursus-it',
    updatedAt: UPDATED_AT,
    content: {
      id: {
        title: 'Tips Memilih Kursus IT & Sertifikasi Cloud yang Berguna untuk CV',
        excerpt:
          'Cara memilih kursus IT gratis yang relevan dengan karier, memanfaatkan sertifikasi cloud untuk CV, dan menghindari jebakan belajar tanpa arah.',
        category: 'Karier IT',
        readingTime: '5 menit baca',
        blocks: [
          {
            type: 'paragraph',
            text: 'Bidang IT terus berubah, dan tersedia ribuan kursus gratis yang membuat siapa pun bisa belajar tanpa biaya. Tantangannya bukan lagi menemukan materi, melainkan memilih kursus yang benar-benar berguna untuk karier. Tanpa arah yang jelas, Anda bisa menonton puluhan video tanpa memiliki keterampilan yang bisa dibuktikan kepada perekrut.',
          },
          { type: 'heading', text: 'Mulai dari target pekerjaan, bukan dari judul kursus' },
          {
            type: 'paragraph',
            text: 'Sebelum mengambil kursus, tentukan peran yang ingin Anda capai dalam enam sampai dua belas bulan ke depan, misalnya junior web developer, data analyst, cloud engineer, atau IT support. Setelah target jelas, buka lowongan nyata dan catat keterampilan yang paling sering diminta. Daftar itu menjadi kriteria utama saat memilih kursus, bukan sekadar judul yang terdengar menarik.',
          },
          { type: 'heading', text: 'Kriteria kursus IT yang layak diikuti' },
          {
            type: 'list',
            items: [
              'Relevan dengan target peran dan menyertakan proyek praktik, bukan hanya teori.',
              'Diajarkan oleh instruktur atau institusi yang memiliki pengalaman nyata di bidangnya.',
              'Memiliki kurikulum terbaru yang membahas versi teknologi yang masih dipakai industri.',
              'Mendorong Anda menyelesaikan tugas yang bisa dimasukkan ke portofolio, seperti aplikasi kecil atau laporan analisis.',
              'Menyediakan sertifikat atau jalur persiapan ujian resmi bila Anda membutuhkannya untuk CV.',
            ],
          },
          { type: 'heading', text: 'Memanfaatkan sertifikasi cloud untuk CV' },
          {
            type: 'paragraph',
            text: 'Sertifikasi cloud dari penyedia besar seperti AWS, Microsoft Azure, dan Google Cloud diakui banyak perusahaan. Untuk pemula, sertifikasi tingkat dasar seperti AWS Certified Cloud Practitioner, Microsoft Azure Fundamentals, atau Google Cloud Digital Leader adalah titik awal yang masuk akal. Kursus persiapannya sering tersedia gratis di Udemy atau Coursera, tetapi ujian resminya umumnya berbayar dan tidak selalu menyediakan voucher gratis.',
          },
          {
            type: 'paragraph',
            text: 'Jangan mengejar sertifikasi hanya demi logo di CV. Selalu pasangkan dengan praktik langsung: buat proyek kecil yang menggunakan layanan cloud, seperti hosting situs statis, server fungsi sederhana, atau database terkelola. Di wawancara, kemampuan menjelaskan arsitektur dan biaya proyek Anda sering kali lebih meyakinkan daripada daftar sertifikat.',
          },
          { type: 'heading', text: 'Kebiasaan belajar yang membuat kursus benar-benar berdampak' },
          {
            type: 'paragraph',
            text: 'Ambil satu kursus untuk setiap keterampilan utama, selesaikan sampai akhir, lalu praktikkan dalam proyek nyata selama satu hingga dua minggu. Dokumentasikan hasilnya di portofolio dan perbarui profil LinkedIn atau CV Anda dengan keterampilan yang sudah terbukti. Gunakan katalog CourseHub untuk menemukan kursus IT gratis yang sedang aktif, dan ikuti Channel Telegram agar tidak melewatkan kupon baru. Dengan target yang jelas dan portofolio yang tumbuh, kursus gratis bisa menjadi investasi karier yang sangat bernilai tanpa biaya pendaftaran.',
          },
        ],
      },
      en: {
        title: 'Tips for Choosing IT Courses & Cloud Certifications That Help Your CV',
        excerpt:
          'How to select free IT courses that match your career goals, use cloud certifications effectively on a CV, and avoid directionless learning.',
        category: 'IT Career',
        readingTime: '5 min read',
        blocks: [
          {
            type: 'paragraph',
            text: 'The IT field keeps changing, and thousands of free courses make it possible for anyone to learn at no cost. The challenge is no longer finding material, but choosing courses that are genuinely useful for your career. Without clear direction, you can watch dozens of videos without gaining a skill you can prove to an employer.',
          },
          { type: 'heading', text: 'Start from a job target, not from course titles' },
          {
            type: 'paragraph',
            text: 'Before taking a course, decide which role you want to reach in the next six to twelve months, such as junior web developer, data analyst, cloud engineer, or IT support. Once the target is clear, open real job listings and note the skills requested most often. That list becomes your main filter when choosing courses, instead of titles that simply sound interesting.',
          },
          { type: 'heading', text: 'Criteria for a worthwhile IT course' },
          {
            type: 'list',
            items: [
              'Relevant to your target role and includes hands-on projects, not just theory.',
              'Taught by an instructor or institution with real experience in the field.',
              'Uses an up-to-date curriculum covering technology versions still used in the industry.',
              'Encourages you to finish assignments that can become portfolio pieces, such as a small app or analysis report.',
              'Offers a certificate or official exam preparation if you need it for your CV.',
            ],
          },
          { type: 'heading', text: 'Using cloud certifications on your CV' },
          {
            type: 'paragraph',
            text: 'Cloud certifications from major providers such as AWS, Microsoft Azure, and Google Cloud are recognized by many companies. For beginners, entry-level certifications such as AWS Certified Cloud Practitioner, Microsoft Azure Fundamentals, or Google Cloud Digital Leader are reasonable starting points. Preparation courses are often available for free on Udemy or Coursera, but official exams usually cost money and free vouchers are not always offered.',
          },
          {
            type: 'paragraph',
            text: 'Do not chase certifications just for a logo on your CV. Always pair them with hands-on practice: build small projects using cloud services, such as hosting a static site, deploying a simple serverless function, or using a managed database. In interviews, explaining your project architecture and costs is often more convincing than a list of certificates.',
          },
          { type: 'heading', text: 'Study habits that make courses truly impactful' },
          {
            type: 'paragraph',
            text: 'Take one course per core skill, finish it completely, then practice it in a real project for one to two weeks. Document the result in your portfolio and update your LinkedIn profile or CV with skills you have proven. Use the CourseHub catalog to find active free IT courses, and follow the Telegram Channel so you do not miss new coupons. With a clear target and a growing portfolio, free courses can become a highly valuable career investment with no enrollment cost.',
          },
        ],
      },
    },
  },
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
