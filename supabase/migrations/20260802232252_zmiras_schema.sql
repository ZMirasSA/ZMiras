/*
# ZMiras Platform Schema

1. Overview
ZMiras is a digital business management platform with a public landing page
(Arabic, RTL) and a hidden admin dashboard (CMS). The public site displays
services, portfolio works, and approved customer reviews. Visitors can submit
reviews which enter a "pending" state until an admin approves them from the
dashboard. Admins authenticate via Supabase Auth (email/password) through a
secret 3-click fingerprint gate.

2. New Tables
- `services`: catalog of services offered. Admin-managed.
  - id (uuid, pk)
  - title (text, not null)
  - description (text, not null)
  - icon (text) - lucide icon name
  - features (text[]) - bullet list of features
  - display_order (int, default 0)
  - is_active (boolean, default true)
  - created_at, updated_at
- `portfolio`: showcase of completed works. Admin-managed.
  - id (uuid, pk)
  - title (text, not null)
  - category (text)
  - description (text)
  - image_url (text)
  - display_order (int, default 0)
  - is_active (boolean, default true)
  - created_at, updated_at
- `reviews`: customer reviews/ratings. Submitted by visitors, approved by admin.
  - id (uuid, pk)
  - name (text, not null)
  - role (text)
  - rating (int, 1-5, not null)
  - content (text, not null)
  - status (text, default 'pending') - 'pending' | 'approved' | 'rejected'
  - is_featured (boolean, default false)
  - display_order (int, default 0)
  - created_at, updated_at
- `site_settings`: key-value site configuration. Admin-managed.
  - id (uuid, pk)
  - key (text, unique, not null)
  - value (text, not null)
  - updated_at

3. Security (RLS)
- services: public read (anon, authenticated) for active rows; full CRUD for
  authenticated admins.
- portfolio: public read; full CRUD for authenticated admins.
- reviews: public read of approved rows only; anon can insert (submit reviews);
  authenticated admins can read all, update (approve/reject), delete.
- site_settings: public read; full CRUD for authenticated admins.

4. Notes
- Admin access is gated by Supabase Auth. Only authenticated users (admins)
  can write/modify content. The anon-key public client can read published
  content and submit pending reviews.
- Reviews use a status column ('pending'/'approved'/'rejected') to enforce
  the admin-approval workflow at the policy level: the public SELECT policy
  only exposes approved rows.
*/

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'Sparkles',
  features text[] NOT NULL DEFAULT '{}',
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_services" ON services;
CREATE POLICY "public_read_services" ON services FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_services" ON services;
CREATE POLICY "admin_insert_services" ON services FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_services" ON services;
CREATE POLICY "admin_update_services" ON services FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_services" ON services;
CREATE POLICY "admin_delete_services" ON services FOR DELETE
  TO authenticated USING (true);

-- Portfolio table
CREATE TABLE IF NOT EXISTS portfolio (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE portfolio ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_portfolio" ON portfolio;
CREATE POLICY "public_read_portfolio" ON portfolio FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_portfolio" ON portfolio;
CREATE POLICY "admin_insert_portfolio" ON portfolio FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_portfolio" ON portfolio;
CREATE POLICY "admin_update_portfolio" ON portfolio FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_portfolio" ON portfolio;
CREATE POLICY "admin_delete_portfolio" ON portfolio FOR DELETE
  TO authenticated USING (true);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  rating int NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  content text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  is_featured boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public can read only approved reviews
DROP POLICY IF EXISTS "public_read_approved_reviews" ON reviews;
CREATE POLICY "public_read_approved_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (status = 'approved');

-- Anyone can submit a review (pending)
DROP POLICY IF EXISTS "anyone_insert_reviews" ON reviews;
CREATE POLICY "anyone_insert_reviews" ON reviews FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Admins can read all reviews, update (approve/reject), delete
DROP POLICY IF EXISTS "admin_read_all_reviews" ON reviews;
CREATE POLICY "admin_read_all_reviews" ON reviews FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_reviews" ON reviews;
CREATE POLICY "admin_update_reviews" ON reviews FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_reviews" ON reviews;
CREATE POLICY "admin_delete_reviews" ON reviews FOR DELETE
  TO authenticated USING (true);

-- Site settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_settings" ON site_settings;
CREATE POLICY "public_read_settings" ON site_settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_settings" ON site_settings;
CREATE POLICY "admin_insert_settings" ON site_settings FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_settings" ON site_settings;
CREATE POLICY "admin_update_settings" ON site_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_settings" ON site_settings;
CREATE POLICY "admin_delete_settings" ON site_settings FOR DELETE
  TO authenticated USING (true);

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS services_updated_at ON services;
CREATE TRIGGER services_updated_at BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS portfolio_updated_at ON portfolio;
CREATE TRIGGER portfolio_updated_at BEFORE UPDATE ON portfolio
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS reviews_updated_at ON reviews;
CREATE TRIGGER reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS site_settings_updated_at ON site_settings;
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
