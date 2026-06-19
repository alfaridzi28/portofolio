-- ============================================================
-- MIGRATION: Tambah kolom social links ke tabel profiles
-- Run di SQL Editor Supabase
-- ============================================================

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS github_url   TEXT;
