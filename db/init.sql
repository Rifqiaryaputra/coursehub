CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  type VARCHAR(20) NOT NULL DEFAULT 'course', -- 'course' atau 'practice'
  title TEXT NOT NULL,
  description_id TEXT NOT NULL,
  description_en TEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  instructor VARCHAR(150) NOT NULL,
  rating NUMERIC(3, 2) DEFAULT 0,
  duration NUMERIC(5, 1) DEFAULT 0,
  language VARCHAR(50) DEFAULT 'English',
  level VARCHAR(50) DEFAULT 'All Levels',
  students_num VARCHAR(20) DEFAULT '1.0',
  highlights_id JSONB DEFAULT '[]'::jsonb,
  highlights_en JSONB DEFAULT '[]'::jsonb,
  is_new BOOLEAN DEFAULT TRUE,
  is_expired BOOLEAN DEFAULT FALSE,
  slots_left INTEGER DEFAULT 100,
  coupon_code VARCHAR(100),
  image TEXT NOT NULL,
  url TEXT NOT NULL,
  platform VARCHAR(30) NOT NULL DEFAULT 'udemy',
  access_type VARCHAR(30) NOT NULL DEFAULT 'full_free',
  provider VARCHAR(150),
  source_url TEXT,
  certificate_info_id TEXT,
  certificate_info_en TEXT,
  last_verified_at TIMESTAMPTZ NULL,
  shared_to_tg BOOLEAN DEFAULT FALSE,
  shared_to_tg_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrasi non-breaking untuk database yang sudah berjalan (data Udemy lama tetap aman)
ALTER TABLE courses ADD COLUMN IF NOT EXISTS platform VARCHAR(30) NOT NULL DEFAULT 'udemy';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS access_type VARCHAR(30) NOT NULL DEFAULT 'full_free';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS provider VARCHAR(150);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_id TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_info_en TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ NULL;
ALTER TABLE courses ALTER COLUMN platform SET DEFAULT 'udemy';
UPDATE courses SET platform = 'udemy' WHERE platform IS NULL;
ALTER TABLE courses ALTER COLUMN platform SET NOT NULL;
ALTER TABLE courses ALTER COLUMN access_type SET DEFAULT 'full_free';
ALTER TABLE courses ALTER COLUMN coupon_code DROP NOT NULL;

-- Data contoh awal agar API langsung terisi saat pertama kali dites
INSERT INTO courses (
  slug, type, title, description_id, description_en, category, instructor,
  rating, duration, language, level, students_num,
  highlights_id, highlights_en, is_new, is_expired, slots_left, coupon_code, image, url
) VALUES (
  'business-ops-genai-2026',
  'course',
  'Business Operations Transformation with Generative AI 2026',
  'Optimalkan alur kerja, otomatisasi proses bisnis, dan pimpin inovasi menggunakan solusi berbasis kecerdasan buatan.',
  'Optimize workflows, automate processes, and lead innovation using AI-powered solutions.',
  'Business',
  'Starweaver Academy',
  4.48, 6.5, 'English', 'All Levels', '8.4',
  '["Merancang alur kerja operasional otomatis berbasis AI", "Mengukur efisiensi biaya & ROI penerapan AI", "Studi kasus tata kelola dan manajemen risiko AI"]'::jsonb,
  '["Design automated operational workflows powered by Generative AI", "Measure cost efficiency and ROI of enterprise AI adoption", "Real-world AI governance and risk management case studies"]'::jsonb,
  TRUE, FALSE, 42, 'OPSGENAI26',
  'https://placehold.co/640x360/1e2a1d/b8df9b?text=Business+Ops+%2B+Gen+AI',
  'https://www.udemy.com/course/business-ops-genai/?couponCode=OPSGENAI26'
) ON CONFLICT (slug) DO NOTHING;
