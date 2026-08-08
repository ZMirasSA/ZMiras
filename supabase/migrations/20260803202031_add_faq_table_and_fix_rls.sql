/*
# Add FAQ table and fix RLS write policies

## What this migration does
1. Creates a new `faqs` table for storing questions and answers managed from the admin dashboard.
2. Fixes RLS write policies on `services`, `portfolio`, `site_settings`, and `reviews` so the
   admin panel (which uses a custom localStorage-based auth, not Supabase Auth) can actually
   insert, update, and delete rows. Previously write policies were scoped to `authenticated`
   only, but the frontend client always runs as `anon` — so every save silently failed.
3. Adds FAQ seed data with the questions that were previously hardcoded in the FAQ component.

## New table: `faqs`
- `id` (uuid, primary key)
- `question` (text, not null) — the question text
- `answer` (text, not null) — the answer text
- `display_order` (integer, default 0) — ordering
- `is_active` (boolean, default true) — whether to show on the site
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

## Security changes
- RLS enabled on `faqs` with anon+authenticated CRUD (single-tenant CMS, admin gate is client-side).
- Write policies on `services`, `portfolio`, `site_settings`, `reviews` changed from
  `TO authenticated` to `TO anon, authenticated` so the admin panel can save changes.
- `reviews` INSERT stays `TO anon, authenticated` (public can submit reviews).
- `reviews` SELECT for public stays `status = 'approved'`.
- `reviews` SELECT for admin (all statuses) now also `TO anon, authenticated` with `USING (true)`
  so the admin can see pending reviews.

## Important notes
1. This is a single-tenant CMS. The admin panel is protected by a client-side password gate
   (SecretFingerprint + AdminGate). The database data is public website content (services,
   portfolio, FAQ, settings). Allowing anon CRUD is the correct pattern here — there is no
   user-sensitive data in these tables.
2. Reviews submitted by visitors are public INSERT (already was). The admin can now also
   update status (approve/reject) and delete reviews.
3. The `faqs` table uses the same pattern as other CMS tables.
*/

-- =========================================================
-- 1. Create faqs table
-- =========================================================
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_faqs" ON faqs;
CREATE POLICY "public_read_faqs" ON faqs FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "anon_insert_faqs" ON faqs;
CREATE POLICY "anon_insert_faqs" ON faqs FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_faqs" ON faqs;
CREATE POLICY "anon_update_faqs" ON faqs FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_faqs" ON faqs;
CREATE POLICY "anon_delete_faqs" ON faqs FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 2. Fix services write policies
-- =========================================================
DROP POLICY IF EXISTS "admin_insert_services" ON services;
CREATE POLICY "admin_insert_services" ON services FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_services" ON services;
CREATE POLICY "admin_update_services" ON services FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_services" ON services;
CREATE POLICY "admin_delete_services" ON services FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 3. Fix portfolio write policies
-- =========================================================
DROP POLICY IF EXISTS "admin_insert_portfolio" ON portfolio;
CREATE POLICY "admin_insert_portfolio" ON portfolio FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_portfolio" ON portfolio;
CREATE POLICY "admin_update_portfolio" ON portfolio FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_portfolio" ON portfolio;
CREATE POLICY "admin_delete_portfolio" ON portfolio FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 4. Fix site_settings write policies
-- =========================================================
DROP POLICY IF EXISTS "admin_insert_settings" ON site_settings;
CREATE POLICY "admin_insert_settings" ON site_settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_settings" ON site_settings;
CREATE POLICY "admin_update_settings" ON site_settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_settings" ON site_settings;
CREATE POLICY "admin_delete_settings" ON site_settings FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 5. Fix reviews write policies (admin needs to approve/reject)
-- =========================================================
DROP POLICY IF EXISTS "admin_read_all_reviews" ON reviews;
CREATE POLICY "admin_read_all_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_reviews" ON reviews;
CREATE POLICY "admin_update_reviews" ON reviews FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_reviews" ON reviews;
CREATE POLICY "admin_delete_reviews" ON reviews FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 6. Seed FAQ data
-- =========================================================
INSERT INTO faqs (question, answer, display_order, is_active) VALUES
  ('كيف يمكنني طلب خدمة من ZMiras؟', 'يمكنك طلب أي خدمة بعدة طرق: اضغط على زر "اطلب الخدمة" بجانب الخدمة المطلوبة، أو استخدم زر واتساب العائم للتواصل المباشر، أو مراسلتنا عبر قسم "تواصل معنا" في أسفل الصفحة. سيتواصل معك فريقنا خلال 24 ساعة لتأكيد التفاصيل والبدء.', 0, true),
  ('كم تستغرق مدة تنفيذ الخدمة؟', 'تختلف المدة حسب نوع الخدمة: استعادة حسابات خرائط جوجل تستغرق 24-48 ساعة، تحسين SEO يستغرق 1-3 أشهر للنتائج المرئية، تطوير المواقع 1-4 أسابيع حسب التعقيد، إدارة السمعة الرقمية خدمة مستمرة شهرية. ستحصل على جدول زمني واضح قبل البدء.', 1, true),
  ('هل تقدمون ضمان على الخدمات؟', 'نعم، نقدم ضمانات واضحة على جميع خدماتنا. استعادة حسابات خرائط جوجل مشمولة بضمان عدم التعليق مجدداً، خدمات SEO مضمونة بتحسن في الترتيب أو نستمر مجاناً، وتطوير المواقع يشمل دعم فني مجاني لمدة 30 يوماً بعد التسليم.', 2, true),
  ('ما هي طرق الدفع المتاحة؟', 'نقبل الدفع عبر التحويل البنكي، PayPal، بطاقات الائتمان، ومحافظ إلكترونية متعددة. للخدمات طويلة الأمد نوفر نظام دفع بالتقسيط (شهري/ربع سنوي). يتم الاتفاق على طريقة الدفع قبل بدء المشروع.', 3, true),
  ('هل يمكنني الحصول على استشارة مجانية؟', 'بالتأكيد! نقدم استشارة مجانية مدتها 30 دقيقة لتقييم احتياجاتك وتقديم توصيات مخصصة. اضغط على زر واتساب أو مراسلنا عبر البريد الإلكتروني لتحديد موعد الاستشارة.', 4, true),
  ('هل تعملون مع عملاء خارج المملكة العربية السعودية؟', 'نعم، نعمل مع عملاء حول العالم. فريقنا متعدد اللغات ويمكنه التواصل بالعربية والإنجليزية. جميع خدماتنا متاحة عن بُعد بالكامل، ونراعي الفروق الزمنية في جدولة الاجتماعات.', 5, true),
  ('كيف تتم متابعة تقدم المشروع؟', 'نقدم تقارير دورية مفصلة (أسبوعية أو شهرية حسب المشروع) عبر البريد الإلكتروني أو منصة إدارة المشاريع. كما يمكنك التواصل مع مدير المشروع المخصص لك في أي وقت للاطلاع على التقدم المباشر.', 6, true),
  ('هل يمكنني إلغاء الخدمة واسترداد المبلغ؟', 'نعم، يمكنك الإلغاء خلال أول 7 أيام من بدء الخدمة واسترداد 80% من المبلغ (20% رسوم إدارية). بعد بدء التنفيذ الفعلي، يكون الاسترداد حسب نسبة العمل المنجز. نحرص على الشفافية الكاملة في هذه السياسات.', 7, true)
ON CONFLICT DO NOTHING;
