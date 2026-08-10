-- ============================================================================
-- Schema updates v3 — Featured Product card (shown below the hero section)
-- Run this once in the Supabase SQL editor.
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / IF EXISTS.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FEATURED PRODUCT
-- Single-row config for the "Featured Product" strip shown right below the
-- hero section's trust features bar. All copy/image/price/links are edited
-- from Admin → Featured Product.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS featured_product (
  id TEXT PRIMARY KEY DEFAULT 'global-featured-product',
  is_enabled BOOLEAN DEFAULT true,
  badge_text TEXT DEFAULT 'Featured Product',
  image_url TEXT,
  product_name TEXT DEFAULT 'Moon Lamp',
  tagline TEXT DEFAULT 'A little light.
A lot of vibes.',
  price NUMERIC,
  old_price NUMERIC,
  button_text TEXT DEFAULT 'Shop Now',
  button_link TEXT DEFAULT '/shop',
  view_all_link TEXT DEFAULT '/shop',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

INSERT INTO featured_product (id)
VALUES ('global-featured-product')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. FEATURED PRODUCT FEATURES
-- Up to 4 small icon + label highlights shown next to the product
-- (e.g. "3D Moon Glow", "USB Rechargeable", "Touch Control", "Perfect Gift").
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS featured_product_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  icon TEXT NOT NULL DEFAULT 'sparkles',
  label TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
