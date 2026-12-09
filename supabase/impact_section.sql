-- ============================================================================
-- 18. Impact Section ("Satisfied Scholars & Proven Outcomes"), admin-managed
-- Run this once in the Supabase SQL editor on an existing database.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.impact_section_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  eyebrow TEXT NOT NULL DEFAULT 'SCHOLAR TRUST & IMPACT' CHECK (char_length(eyebrow) <= 80),
  heading_plain TEXT NOT NULL DEFAULT 'Satisfied Scholars &' CHECK (char_length(heading_plain) <= 120),
  heading_highlight TEXT NOT NULL DEFAULT 'Proven Outcomes' CHECK (char_length(heading_highlight) <= 120),
  show_rating BOOLEAN NOT NULL DEFAULT TRUE,
  rating_text TEXT NOT NULL DEFAULT '4.9 / 5.0 Scholar Rating' CHECK (char_length(rating_text) <= 80),
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_impact_section_settings_updated_at ON public.impact_section_settings;
CREATE TRIGGER trg_impact_section_settings_updated_at
  BEFORE UPDATE ON public.impact_section_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value INTEGER NOT NULL CHECK (value BETWEEN 0 AND 100000000),
  suffix TEXT NOT NULL DEFAULT '' CHECK (char_length(suffix) <= 8),
  label TEXT NOT NULL CHECK (char_length(label) BETWEEN 2 AND 120),
  detail TEXT NOT NULL DEFAULT '' CHECK (char_length(detail) <= 300),
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impact_metrics_active_order ON public.impact_metrics(is_active, display_order);

DROP TRIGGER IF EXISTS trg_impact_metrics_updated_at ON public.impact_metrics;
CREATE TRIGGER trg_impact_metrics_updated_at
  BEFORE UPDATE ON public.impact_metrics
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.impact_section_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.impact_section_settings, public.impact_metrics TO service_role;
GRANT SELECT ON public.impact_section_settings, public.impact_metrics TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.impact_section_settings, public.impact_metrics TO authenticated;

DROP POLICY IF EXISTS "Public can read impact settings" ON public.impact_section_settings;
CREATE POLICY "Public can read impact settings"
  ON public.impact_section_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Content admins can manage impact settings" ON public.impact_section_settings;
CREATE POLICY "Content admins can manage impact settings"
  ON public.impact_section_settings FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Public can read active impact metrics" ON public.impact_metrics;
CREATE POLICY "Public can read active impact metrics"
  ON public.impact_metrics FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins can read all impact metrics" ON public.impact_metrics;
CREATE POLICY "Content admins can read all impact metrics"
  ON public.impact_metrics FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage impact metrics" ON public.impact_metrics;
CREATE POLICY "Content admins can manage impact metrics"
  ON public.impact_metrics FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- Seed: the section exactly as it currently appears on the website.
-- Idempotent (fixed IDs / unique key + ON CONFLICT DO NOTHING).
INSERT INTO public.impact_section_settings (site_key) VALUES ('default')
ON CONFLICT (site_key) DO NOTHING;

INSERT INTO public.impact_metrics (id, value, suffix, label, detail, display_order, is_active)
VALUES
  ('00000000-0000-4000-8000-000000000101', 500, '+', 'Satisfied Scholars & Researchers', 'Doctoral candidates, faculty, and independent investigators guided across disciplines.', 1, TRUE),
  ('00000000-0000-4000-8000-000000000102', 150, '+', 'Manuscripts & Publications Guided', 'Structured scientific writing, peer-review readiness, and journal submission support.', 2, TRUE),
  ('00000000-0000-4000-8000-000000000103', 98, '%', 'Scholar Satisfaction Rate', 'Consistent positive feedback across mentorship cohorts, editing, and IPR advisory.', 3, TRUE),
  ('00000000-0000-4000-8000-000000000104', 40, '+', 'Seminars, Webinars & IPR Clinics', 'Interactive academic sessions on research methodology, analytics, and patent filing.', 4, TRUE)
ON CONFLICT (id) DO NOTHING;
