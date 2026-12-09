-- ============================================================================
-- 16. Scholar Reviews (public submissions + admin moderation)
-- Run this once in the Supabase SQL editor on an existing database.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.scholar_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  role TEXT NOT NULL CHECK (char_length(role) BETWEEN 2 AND 120),
  discipline TEXT NOT NULL CHECK (char_length(discipline) BETWEEN 2 AND 120),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  quote TEXT NOT NULL CHECK (char_length(quote) BETWEEN 20 AND 1200),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Optional highlight chip shown on the review card (e.g. "Scopus-Indexed Publication").
ALTER TABLE public.scholar_reviews
  ADD COLUMN IF NOT EXISTS outcome TEXT CHECK (outcome IS NULL OR char_length(outcome) <= 160);

CREATE INDEX IF NOT EXISTS idx_scholar_reviews_status ON public.scholar_reviews(status);
CREATE INDEX IF NOT EXISTS idx_scholar_reviews_created_at ON public.scholar_reviews(created_at DESC);

DROP TRIGGER IF EXISTS trg_scholar_reviews_updated_at ON public.scholar_reviews;
CREATE TRIGGER trg_scholar_reviews_updated_at
  BEFORE UPDATE ON public.scholar_reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.scholar_reviews ENABLE ROW LEVEL SECURITY;

-- Table privileges (this project grants explicitly; RLS policies above still
-- decide which rows each role may touch).
GRANT ALL ON public.scholar_reviews TO service_role;
GRANT SELECT ON public.scholar_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scholar_reviews TO authenticated;

-- Visitors can only READ approved reviews. There is deliberately NO public
-- INSERT policy: submissions go through /api/public/reviews, which validates
-- input, rate-limits, and inserts with the server-side service role.
DROP POLICY IF EXISTS "Public can read approved scholar reviews" ON public.scholar_reviews;
CREATE POLICY "Public can read approved scholar reviews"
  ON public.scholar_reviews FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

DROP POLICY IF EXISTS "Content admins can read all scholar reviews" ON public.scholar_reviews;
CREATE POLICY "Content admins can read all scholar reviews"
  ON public.scholar_reviews FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage scholar reviews" ON public.scholar_reviews;
CREATE POLICY "Content admins can manage scholar reviews"
  ON public.scholar_reviews FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));
