-- ============================================================================
-- 17. Certificates (admin-managed, shown in the homepage carousel)
-- Run this once in the Supabase SQL editor on an existing database.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 600),
  issued_label TEXT CHECK (issued_label IS NULL OR char_length(issued_label) <= 60),
  image_url TEXT NOT NULL,
  image_alt TEXT,
  imagekit_file_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certificates_active_order ON public.certificates(is_active, display_order);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.certificates TO service_role;
GRANT SELECT ON public.certificates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certificates TO authenticated;

DROP POLICY IF EXISTS "Public can read active certificates" ON public.certificates;
CREATE POLICY "Public can read active certificates"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins can read all certificates" ON public.certificates;
CREATE POLICY "Content admins can read all certificates"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage certificates" ON public.certificates;
CREATE POLICY "Content admins can manage certificates"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));
