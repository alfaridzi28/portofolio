-- ============================================================
-- MIGRATION: Menambahkan kolom bahasa Inggris untuk multi-bahasa
-- ============================================================

-- 1. Profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS role_en TEXT,
  ADD COLUMN IF NOT EXISTS bio_en TEXT;

-- 2. Educations
ALTER TABLE educations
  ADD COLUMN IF NOT EXISTS major_en TEXT,
  ADD COLUMN IF NOT EXISTS institution_en TEXT;

-- 3. Experiences
ALTER TABLE experiences
  ADD COLUMN IF NOT EXISTS role_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT[];
