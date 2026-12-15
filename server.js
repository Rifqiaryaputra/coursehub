require('dotenv').config();
const path = require('path');
const express = require('express');
const { Pool } = require('pg');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 3000;

// Koneksi ke PostgreSQL di container "db"
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. Cek kesehatan server & database
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 2. Ambil semua daftar kursus untuk ditampilkan di frontend
app.get('/api/courses', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM courses ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ error: 'Gagal mengambil data kursus' });
  }
});

// 3. Kurangi sisa slot saat user klik "Salin Kode"
app.post('/api/courses/:id/claim', async (req, res) => {
  const courseId = Number(req.params.id);
  if (!Number.isInteger(courseId)) {
    return res.status(400).json({ error: 'ID kursus tidak valid' });
  }

  try {
    const result = await pool.query(
      `UPDATE courses
       SET slots_left = GREATEST(slots_left - 1, 0),
           is_expired = CASE WHEN slots_left - 1 <= 0 THEN TRUE ELSE is_expired END
       WHERE id = $1 AND is_expired = FALSE
       RETURNING id, slots_left, is_expired`,
      [courseId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan atau sudah kedaluwarsa' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error claiming slot:', err);
    res.status(500).json({ error: 'Gagal memperbarui slot' });
  }
});

// 4. Jadwal otomatis (Cron Job) tiap 30 menit — nanti diisi logika scraper
cron.schedule('*/30 * * * *', () => {
  console.log('[SCRAPER] Menjalankan pengecekan kupon terbaru:', new Date().toISOString());
  // TODO: Fetch data dari aggregator & simpan ke PostgreSQL
});

app.listen(PORT, () => {
  console.log(`CourseHub berjalan di http://localhost:${PORT}`);
});