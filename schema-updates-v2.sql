-- ============================================================================
-- Schema updates v2 — Announcement bar/ad, Home banner (mobile+desktop), Hero
-- Run this once in the Supabase SQL editor.
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / IF EXISTS.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ANNOUNCEMENTS
-- The app code reads/writes `message` and `updated_at`, but the original
-- table only has `text` (no `updated_at`). That mismatch is why the
-- announcement bar has been failing to save/load. This migrates the column
-- and adds the fields needed for the new closable image ad popup.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'text'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'announcements' AND column_name = 'message'
  ) THEN
    ALTER TABLE announcements RENAME COLUMN text TO message;
  END IF;
END $$;

ALTER TABLE announcements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- Image ad shown as a closable popup when a visitor opens the site.
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS image_enabled BOOLEAN DEFAULT false;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS image_url_desktop TEXT;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS image_url_mobile TEXT;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS image_link_url TEXT;

-- ----------------------------------------------------------------------------
-- 2. SETTINGS
-- Small global settings table (currently just the home banner on/off flag).
-- This table never existed, which is why the Home Banner admin toggle
-- silently failed.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'global-settings-id',
  home_banner_enabled BOOLEAN DEFAULT false
);

INSERT INTO settings (id, home_banner_enabled)
VALUES ('global-settings-id', false)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. HOME BANNER IMAGES
-- Also never existed as a table. Adds a separate mobile image per slide so
-- the admin can upload one landscape image for desktop and one
-- portrait/square image for mobile.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS home_banner_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,          -- desktop / pc image
  image_url_mobile TEXT,            -- optional mobile image (falls back to image_url)
  link_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 4. HERO SLIDES
-- No new columns needed. The admin code used to insert a `position`
-- ('left'/'right') value that the table never had, which made every hero
-- slide upload fail. The app has been changed to stop using `position` and
-- to use the existing title/subtitle/button_text/button_link columns
-- instead, so no migration is required here — just don't run any old script
-- that references hero_slides.position.
-- ----------------------------------------------------------------------------
