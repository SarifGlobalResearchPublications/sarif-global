-- ============================================================================
-- 19. LinkedIn Posts (homepage "LinkedIn Highlights & Community Posts")
-- Run this once in the Supabase SQL editor on an existing database.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.linkedin_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  category TEXT NOT NULL DEFAULT 'Community' CHECK (char_length(category) BETWEEN 1 AND 40),
  -- Only LinkedIn's own embed URLs are accepted, so this can safely be used as an iframe src.
  embed_url TEXT NOT NULL CHECK (embed_url ~ '^https://www\.linkedin\.com/embed/feed/update/urn:li:(share|ugcPost|activity):[0-9]{10,25}$'),
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_linkedin_posts_active_order ON public.linkedin_posts(is_active, display_order);

DROP TRIGGER IF EXISTS trg_linkedin_posts_updated_at ON public.linkedin_posts;
CREATE TRIGGER trg_linkedin_posts_updated_at
  BEFORE UPDATE ON public.linkedin_posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.linkedin_posts ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.linkedin_posts TO service_role;
GRANT SELECT ON public.linkedin_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.linkedin_posts TO authenticated;

DROP POLICY IF EXISTS "Public can read active linkedin posts" ON public.linkedin_posts;
CREATE POLICY "Public can read active linkedin posts"
  ON public.linkedin_posts FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins can read all linkedin posts" ON public.linkedin_posts;
CREATE POLICY "Content admins can read all linkedin posts"
  ON public.linkedin_posts FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage linkedin posts" ON public.linkedin_posts;
CREATE POLICY "Content admins can manage linkedin posts"
  ON public.linkedin_posts FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- Seed: the posts currently shown on the website (idempotent).
INSERT INTO public.linkedin_posts (id, title, category, embed_url, display_order, is_active)
VALUES
  ('00000000-0000-4000-8000-000000000201', 'Scholarly Research & Publication Milestone', 'Research Update', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7531952862495617024', 1, TRUE),
  ('00000000-0000-4000-8000-000000000202', 'Academic Mentorship & Community Highlight', 'Mentorship', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7526977371355287554', 2, TRUE),
  ('00000000-0000-4000-8000-000000000203', 'In-Depth Research & Innovation Feature', 'Featured Post', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7526088507560353793', 3, TRUE),
  ('00000000-0000-4000-8000-000000000204', 'Scientific Writing & Editorial Excellence', 'Scientific Writing', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7521135296730800128', 4, TRUE),
  ('00000000-0000-4000-8000-000000000205', 'Scholarly Collaboration & Outreach', 'Collaboration', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7521068145558593536', 5, TRUE),
  ('00000000-0000-4000-8000-000000000206', 'Research Community Announcement', 'Announcement', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7514934256284946432', 6, TRUE),
  ('00000000-0000-4000-8000-000000000207', 'Academic Workshop & Training Insights', 'Workshop', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7508587672534421504', 7, TRUE),
  ('00000000-0000-4000-8000-000000000208', 'Research Impact & Scholarly Dialogue', 'UGC Spotlight', 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7504928000803713024', 8, TRUE),
  ('00000000-0000-4000-8000-000000000209', 'IPR & Innovation Awareness Initiative', 'IPR & Innovation', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7503368457845891072', 9, TRUE),
  ('00000000-0000-4000-8000-000000000210', 'Global Research Publications & SARIF', 'Community', 'https://www.linkedin.com/embed/feed/update/urn:li:share:7501684075460620289', 10, TRUE)
ON CONFLICT (id) DO NOTHING;
