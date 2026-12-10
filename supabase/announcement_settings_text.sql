-- ============================================================================
-- 22. Announcements: editable section text (homepage section + /announcements)
-- Run this once in the Supabase SQL editor on an existing database.
-- Safe to re-run.
-- ============================================================================
ALTER TABLE public.announcement_settings
  ADD COLUMN IF NOT EXISTS eyebrow TEXT NOT NULL DEFAULT 'News & Updates'
    CHECK (char_length(eyebrow) BETWEEN 1 AND 40),
  ADD COLUMN IF NOT EXISTS heading_plain TEXT NOT NULL DEFAULT 'Latest'
    CHECK (char_length(heading_plain) <= 60),
  ADD COLUMN IF NOT EXISTS heading_highlight TEXT NOT NULL DEFAULT 'Announcements'
    CHECK (char_length(heading_highlight) <= 60),
  ADD COLUMN IF NOT EXISTS subtitle TEXT NOT NULL
    DEFAULT 'Events, calls for papers, deadlines and notices from SARIF.'
    CHECK (char_length(subtitle) <= 240),
  ADD COLUMN IF NOT EXISTS page_heading_plain TEXT NOT NULL DEFAULT 'Announcements &'
    CHECK (char_length(page_heading_plain) <= 60),
  ADD COLUMN IF NOT EXISTS page_heading_highlight TEXT NOT NULL DEFAULT 'Notices'
    CHECK (char_length(page_heading_highlight) <= 60),
  ADD COLUMN IF NOT EXISTS page_subtitle TEXT NOT NULL
    DEFAULT 'Events, webinars, calls for papers, deadlines, results and important notices from SARIF.'
    CHECK (char_length(page_subtitle) <= 240);
