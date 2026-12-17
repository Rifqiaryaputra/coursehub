# CourseHub 🎓

**CourseHub** adalah katalog kursus gratis dari **Udemy** (kupon 100% gratis) dan **Coursera** (akses gratis / mode audit tanpa kartu kredit) yang diperbarui secara otomatis setiap hari.

🌐 **Live Demo:** [https://course.boocyn.my.id](https://course.boocyn.my.id)

---

## ✨ Fitur Utama

- **Multi-Platform (Udemy & Coursera):**
  - **Udemy:** Kupon 100% gratis lengkap dengan validasi langsung, sistem *Salin Kode*, dan pelacak sisa slot.
  - **Coursera:** Kursus gratis / mode audit resmi dari universitas & institusi ternama tanpa kode kupon dan tanpa kartu kredit.
- **Auto-Scraper & Revalidasi Terjadwal:**
  - Scraper **Udemy** berjalan setiap **15 menit** (`*/15 * * * *`) lengkap dengan auto-revalidasi kupon aktif & pembersihan otomatis kursus kedaluwarsa lama.
  - Scraper **Coursera** berjalan setiap **8 jam sekali** (`0 */8 * * *`) dengan mematuhi `robots.txt` dan dilengkapi fallback JSON kurasi.
- **UI Modern & Responsif:**
  - Palet **Matcha Sage & Obsidian** dengan **Light / Dark Mode**.
  - **Dwibahasa penuh (ID | EN)** dengan deteksi & penyimpanan di `localStorage`.
  - *Unified search bar*, filter dropdown platform, filter kategori, grid **4×4 (16 kartu/halaman)**, paginasi ringkas, dan bagian **FAQ**.
- **Notifikasi & Komunitas:** Integrasi rekap harian Telegram dan tautan langsung ke Grup WhatsApp.

---

## 🛠️ Tech Stack

- **Frontend & API:** Next.js 15 (App Router, Standalone), TypeScript, Tailwind CSS
- **Worker & Scraper:** Node.js 20 (`node-cron`, `impit`)
- **Database:** PostgreSQL 16
- **Deployment:** Docker Compose (3 service: `db`, `worker`, `web`)

---

## 📁 Struktur Proyek

```text
coursehub/
├── db/
│   └── init.sql               # Skema & migrasi PostgreSQL non-breaking
├── web/                       # Aplikasi Next.js (App Router) & API Routes
├── worker/                    # Service auto-scraper (Udemy & Coursera) & Telegram digest
│   ├── data/                  # Fallback data impor Coursera (JSON)
│   ├── courseraScraper.js     # Modul scraper Coursera terpisah
│   ├── scraper.js             # Modul scraper & revalidasi Udemy
│   └── worker.js              # Scheduler cron & endpoint internal
└── docker-compose.yml         # Orkestrasi db, worker, dan web
```

---

## 🚀 Menjalankan Secara Lokal

1. **Clone repositori:**
   ```bash
   git clone https://github.com/Rifqiaryaputra/coursehub.git
   cd coursehub
   ```

2. **Siapkan file `.env`:**
   Buat file `.env` di root proyek dan isi variabel yang diperlukan:
   ```env
   PORT=3000
   POSTGRES_USER=coursehub_user
   POSTGRES_PASSWORD=ganti_password_aman
   POSTGRES_DB=coursehub_db
   DATABASE_URL=postgres://coursehub_user:ganti_password_aman@db:5432/coursehub_db
   SCRAPER_SECRET=ganti_secret_aman
   TZ=Asia/Jakarta
   ```

3. **Jalankan dengan Docker Compose:**
   ```bash
   docker compose up -d --build
   ```

4. Akses aplikasi di **`http://localhost:3000`**.

---

## 📄 Catatan Legalitas

CourseHub hanya menampilkan metadata publik kursus dan mengarahkan pengunjung langsung ke halaman resmi Udemy maupun Coursera. Seluruh kupon Udemy bersifat resmi dari instruktur, dan seluruh kursus Coursera yang ditampilkan bebas dari jebakan langganan/kartu kredit.