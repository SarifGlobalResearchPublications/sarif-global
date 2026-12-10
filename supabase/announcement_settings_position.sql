-- ============================================================================
-- 24. Announcements: where the section sits on the homepage.
-- Run once in the Supabase SQL editor. Safe to re-run.
-- ============================================================================
ALTER TABLE public.announcement_settings
  ADD COLUMN IF NOT EXISTS home_position TEXT NOT NULL DEFAULT 'after_hero'
    CHECK (home_position IN (
      'after_hero', 'after_about', 'after_services', 'after_activities',
      'after_purpose', 'after_impact', 'after_reviews', 'after_certificates',
      'after_leadership', 'after_membership'
    ));
