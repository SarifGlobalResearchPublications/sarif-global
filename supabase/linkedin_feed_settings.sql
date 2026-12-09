-- ============================================================================
-- 20. LinkedIn feed visibility switch (hide/show the whole homepage section)
-- Run this once in the Supabase SQL editor on an existing database.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.linkedin_feed_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_linkedin_feed_settings_updated_at ON public.linkedin_feed_settings;
CREATE TRIGGER trg_linkedin_feed_settings_updated_at
  BEFORE UPDATE ON public.linkedin_feed_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.linkedin_feed_settings ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.linkedin_feed_settings TO service_role;
GRANT SELECT ON public.linkedin_feed_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.linkedin_feed_settings TO authenticated;

DROP POLICY IF EXISTS "Public can read linkedin feed settings" ON public.linkedin_feed_settings;
CREATE POLICY "Public can read linkedin feed settings"
  ON public.linkedin_feed_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Content admins can manage linkedin feed settings" ON public.linkedin_feed_settings;
CREATE POLICY "Content admins can manage linkedin feed settings"
  ON public.linkedin_feed_settings FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

INSERT INTO public.linkedin_feed_settings (site_key, is_visible) VALUES ('default', TRUE)
ON CONFLICT (site_key) DO NOTHING;
