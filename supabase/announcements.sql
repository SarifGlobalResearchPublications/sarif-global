-- ============================================================================
-- 21. Announcements (admin-managed; homepage section + /announcements page)
-- Run this once in the Supabase SQL editor on an existing database.
-- Safe to re-run.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 90),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 180),
  summary TEXT CHECK (summary IS NULL OR char_length(summary) <= 320),
  body TEXT CHECK (body IS NULL OR char_length(body) <= 8000),
  image_url TEXT,
  image_alt TEXT,
  imagekit_file_id TEXT,
  -- Custom badge, e.g. "Important", "Event", "Deadline"
  badge_label TEXT CHECK (badge_label IS NULL OR char_length(badge_label) <= 30),
  badge_color TEXT NOT NULL DEFAULT 'gold'
    CHECK (badge_color IN ('gold', 'navy', 'green', 'red', 'blue', 'purple')),
  -- "NEW" tag: shown for new_badge_days days after published_at
  show_new_badge BOOLEAN NOT NULL DEFAULT TRUE,
  new_badge_days INTEGER NOT NULL DEFAULT 7 CHECK (new_badge_days BETWEEN 1 AND 365),
  -- Optional call-to-action button
  link_url TEXT,
  link_label TEXT CHECK (link_label IS NULL OR char_length(link_label) <= 40),
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT announcements_expiry_after_publish
    CHECK (expires_at IS NULL OR expires_at > published_at)
);

CREATE INDEX IF NOT EXISTS idx_announcements_public_order
  ON public.announcements(is_published, is_pinned DESC, published_at DESC);

DROP TRIGGER IF EXISTS trg_announcements_updated_at ON public.announcements;
CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.announcements TO service_role;
GRANT SELECT ON public.announcements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;

-- Public sees only published, already-live, not-yet-expired announcements.
DROP POLICY IF EXISTS "Public can read live announcements" ON public.announcements;
CREATE POLICY "Public can read live announcements"
  ON public.announcements FOR SELECT
  TO anon, authenticated
  USING (
    is_published = TRUE
    AND published_at <= NOW()
    AND (expires_at IS NULL OR expires_at > NOW())
  );

DROP POLICY IF EXISTS "Content admins can read all announcements" ON public.announcements;
CREATE POLICY "Content admins can read all announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage announcements" ON public.announcements;
CREATE POLICY "Content admins can manage announcements"
  ON public.announcements FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- Section settings (single row, site_key = 'default')
CREATE TABLE IF NOT EXISTS public.announcement_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  show_on_home BOOLEAN NOT NULL DEFAULT TRUE,
  home_count INTEGER NOT NULL DEFAULT 5 CHECK (home_count BETWEEN 1 AND 12),
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_announcement_settings_updated_at ON public.announcement_settings;
CREATE TRIGGER trg_announcement_settings_updated_at
  BEFORE UPDATE ON public.announcement_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.announcement_settings ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.announcement_settings TO service_role;
GRANT SELECT ON public.announcement_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcement_settings TO authenticated;

DROP POLICY IF EXISTS "Public can read announcement settings" ON public.announcement_settings;
CREATE POLICY "Public can read announcement settings"
  ON public.announcement_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Content admins can manage announcement settings" ON public.announcement_settings;
CREATE POLICY "Content admins can manage announcement settings"
  ON public.announcement_settings FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

INSERT INTO public.announcement_settings (site_key, show_on_home, home_count)
VALUES ('default', TRUE, 5)
ON CONFLICT (site_key) DO NOTHING;
