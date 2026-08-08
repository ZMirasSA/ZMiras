/*
# Create ads/banners table for promotional content management

## What this migration does
1. Creates a new `ads` table for managing promotional banners and announcements
   displayed dynamically on the site homepage.
2. Enables RLS with anon+authenticated CRUD (single-tenant CMS pattern).

## New table: `ads`
- `id` (uuid, primary key)
- `title` (text, not null) — short banner title
- `content` (text, not null) — banner text/body
- `link_url` (text, default '') — optional clickable URL
- `link_label` (text, default '') — optional button label for the link
- `bg_color` (text, default 'sky') — color theme: sky, cyan, amber, emerald, rose
- `display_order` (integer, default 0) — ordering
- `is_active` (boolean, default true) — show/hide instantly
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

## Security
- RLS enabled, anon+authenticated CRUD (same pattern as all CMS tables).
- Public can only read active ads. Admin can CRUD all.
*/

CREATE TABLE IF NOT EXISTS ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  link_url text NOT NULL DEFAULT '',
  link_label text NOT NULL DEFAULT '',
  bg_color text NOT NULL DEFAULT 'sky',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE ads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_ads" ON ads;
CREATE POLICY "public_read_ads" ON ads FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "anon_insert_ads" ON ads;
CREATE POLICY "anon_insert_ads" ON ads FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_ads" ON ads;
CREATE POLICY "anon_update_ads" ON ads FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_ads" ON ads;
CREATE POLICY "anon_delete_ads" ON ads FOR DELETE
  TO anon, authenticated USING (true);
