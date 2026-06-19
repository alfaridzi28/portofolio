-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Run AFTER 01_schema.sql
-- ============================================================

-- ============================================================
-- Enable RLS on all tables
-- ============================================================
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE educations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills      ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES
-- ============================================================
-- Public can SELECT (read)
CREATE POLICY "profiles_public_read"
    ON profiles FOR SELECT
    USING (true);

-- Only authenticated users (admin) can INSERT
CREATE POLICY "profiles_auth_insert"
    ON profiles FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated users (admin) can UPDATE
CREATE POLICY "profiles_auth_update"
    ON profiles FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Only authenticated users (admin) can DELETE
CREATE POLICY "profiles_auth_delete"
    ON profiles FOR DELETE
    USING (auth.role() = 'authenticated');

-- ============================================================
-- EDUCATIONS
-- ============================================================
CREATE POLICY "educations_public_read"
    ON educations FOR SELECT
    USING (true);

CREATE POLICY "educations_auth_insert"
    ON educations FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "educations_auth_update"
    ON educations FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "educations_auth_delete"
    ON educations FOR DELETE
    USING (auth.role() = 'authenticated');

-- ============================================================
-- EXPERIENCES
-- ============================================================
CREATE POLICY "experiences_public_read"
    ON experiences FOR SELECT
    USING (true);

CREATE POLICY "experiences_auth_insert"
    ON experiences FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "experiences_auth_update"
    ON experiences FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "experiences_auth_delete"
    ON experiences FOR DELETE
    USING (auth.role() = 'authenticated');

-- ============================================================
-- SKILLS
-- ============================================================
CREATE POLICY "skills_public_read"
    ON skills FOR SELECT
    USING (true);

CREATE POLICY "skills_auth_insert"
    ON skills FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "skills_auth_update"
    ON skills FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "skills_auth_delete"
    ON skills FOR DELETE
    USING (auth.role() = 'authenticated');
