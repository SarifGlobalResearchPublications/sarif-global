-- ============================================================================
-- 23. Announcements: homepage layout ("featured" = big first card + list,
--     "grid" = equal cards). Run once in the Supabase SQL editor. Safe to re-run.
-- ============================================================================
ALTER TABLE public.announcement_settings
  ADD COLUMN IF NOT EXISTS home_layout TEXT NOT NULL DEFAULT 'featured'
    CHECK (home_layout IN ('featured', 'grid'));
