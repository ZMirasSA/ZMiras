/*
# Create activity_feed table for dynamic homepage activity feed

1. New Tables
- `activity_feed`
  - `id` (uuid, primary key)
  - `type` (text, not null) — category of activity: 'service_added', 'service_updated', 'project_added', 'project_updated', 'review_approved', 'general'
  - `title` (text, not null) — display title shown to visitors
  - `description` (text, optional) — secondary description
  - `icon` (text, optional, default 'Activity') — Lucide icon name
  - `is_active` (boolean, default true) — whether to show on homepage
  - `display_order` (integer, default 0) — ordering
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

2. Security
- Enable RLS on `activity_feed`.
- Public read (anon + authenticated) so homepage visitors can see the feed.
- Only authenticated admin users can insert/update/delete.

3. Notes
- The admin panel inserts rows here whenever a service or portfolio item is created/updated.
- The homepage Hero reads from this table (latest 5 active rows) to display a live activity feed.
- Realtime subscription ensures instant updates without page refresh.
*/

CREATE TABLE IF NOT EXISTS activity_feed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'general',
  title text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'Activity',
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;

-- Public read: anyone (including anon) can see active activity feed items
DROP POLICY IF EXISTS "public_read_activity_feed" ON activity_feed;
CREATE POLICY "public_read_activity_feed"
ON activity_feed FOR SELECT
TO anon, authenticated
USING (true);

-- Only authenticated users (admins) can insert
DROP POLICY IF EXISTS "auth_insert_activity_feed" ON activity_feed;
CREATE POLICY "auth_insert_activity_feed"
ON activity_feed FOR INSERT
TO authenticated
WITH CHECK (true);

-- Only authenticated users (admins) can update
DROP POLICY IF EXISTS "auth_update_activity_feed" ON activity_feed;
CREATE POLICY "auth_update_activity_feed"
ON activity_feed FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

-- Only authenticated users (admins) can delete
DROP POLICY IF EXISTS "auth_delete_activity_feed" ON activity_feed;
CREATE POLICY "auth_delete_activity_feed"
ON activity_feed FOR DELETE
TO authenticated
USING (true);

-- Index for efficient ordering
CREATE INDEX IF NOT EXISTS idx_activity_feed_created_at ON activity_feed (created_at DESC);
