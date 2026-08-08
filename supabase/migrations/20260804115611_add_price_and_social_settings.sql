/*
# Add price fields to ads table + social link settings

## What this migration does
1. Adds `price_old` and `price_new` text columns to the `ads` table for optional
   promotional pricing display (e.g. "كان 500$ وبقى 299$").
2. Seeds social media link settings into `site_settings` if they don't exist.

## Modified table: `ads`
- `price_old` (text, default '') — optional original price
- `price_new` (text, default '') — optional new/discounted price

## New settings seeded: `site_settings`
- `social_x` — Twitter/X link
- `social_facebook` — Facebook link
- `social_youtube` — YouTube link
- `social_instagram` — Instagram link
- `social_linkedin` — LinkedIn link
- `social_tiktok` — TikTok link

## Security
- No RLS changes needed; existing policies cover the new columns (all columns are writable by anon).
*/

ALTER TABLE ads ADD COLUMN IF NOT EXISTS price_old text NOT NULL DEFAULT '';
ALTER TABLE ads ADD COLUMN IF NOT EXISTS price_new text NOT NULL DEFAULT '';

INSERT INTO site_settings (key, value) VALUES
  ('social_x', ''),
  ('social_facebook', ''),
  ('social_youtube', ''),
  ('social_instagram', ''),
  ('social_linkedin', ''),
  ('social_tiktok', '')
ON CONFLICT (key) DO NOTHING;
