-- ============================================================
-- PORTFOLIO DATABASE SCHEMA
-- Author: Muhammad Yusuf Rifqi Al Faridzi
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name   TEXT NOT NULL,
    role        TEXT NOT NULL,
    bio         TEXT,
    phone       TEXT,
    email       TEXT UNIQUE NOT NULL,
    address     TEXT,
    avatar_url  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE profiles IS 'Stores the owner profile/about information.';

-- ============================================================
-- TABLE: educations
-- ============================================================
CREATE TABLE IF NOT EXISTS educations (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution  TEXT NOT NULL,
    major        TEXT NOT NULL,
    start_year   INTEGER NOT NULL,
    end_year     INTEGER,
    description  TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE educations IS 'Stores educational background entries.';

-- ============================================================
-- TABLE: experiences
-- ============================================================
CREATE TABLE IF NOT EXISTS experiences (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company      TEXT NOT NULL,
    role         TEXT NOT NULL,
    description  TEXT[],           -- Array of bullet-point descriptions
    start_date   DATE NOT NULL,
    end_date     DATE,             -- NULL means "present / sekarang"
    tech_stack   TEXT[],           -- Array of technologies used
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE experiences IS 'Stores work experience entries. end_date NULL = currently working here.';

-- ============================================================
-- TABLE: skills
-- ============================================================
CREATE TABLE IF NOT EXISTS skills (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name       TEXT NOT NULL,
    category   TEXT NOT NULL,      -- e.g. 'Language', 'Framework', 'Database', 'Tool'
    icon_url   TEXT,               -- Optional: URL to skill icon/logo
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE skills IS 'Stores technical skills grouped by category.';

-- ============================================================
-- TRIGGER: auto-update updated_at timestamp
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_educations_updated_at
    BEFORE UPDATE ON educations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_experiences_updated_at
    BEFORE UPDATE ON experiences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_skills_updated_at
    BEFORE UPDATE ON skills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
