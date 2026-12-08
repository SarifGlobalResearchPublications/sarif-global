-- ============================================================================
-- SARIF Admin Dashboard & CMS - Complete Supabase Schema
-- Migration 001: Tables, Indexes, Functions, and Triggers
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop removed/deprecated tables if present
DROP TABLE IF EXISTS public.website_content CASCADE;
DROP TABLE IF EXISTS public.lead_notes CASCADE;

-- ============================================================================
-- 1. Updated-at Trigger Function
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. Admin Roles & Profiles
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (name IN ('super_admin', 'content_manager', 'lead_manager')),
  display_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role_id UUID REFERENCES public.admin_roles(id) ON DELETE RESTRICT,
  role_name TEXT NOT NULL CHECK (role_name IN ('super_admin', 'content_manager', 'lead_manager')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  avatar_url TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_profiles_role_name ON public.admin_profiles(role_name);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_is_active ON public.admin_profiles(is_active);

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Prevent non-super-admins or self-updates from escalating privileges
CREATE OR REPLACE FUNCTION public.prevent_self_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_role TEXT;
BEGIN
  -- Allow service role / postgres migrations (when auth.uid() is NULL)
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT role_name INTO caller_role
  FROM public.admin_profiles
  WHERE id = auth.uid() AND is_active = TRUE;

  -- Nobody can change their own role or active status
  IF NEW.id = auth.uid() AND (
    NEW.role_name IS DISTINCT FROM OLD.role_name OR
    NEW.role_id IS DISTINCT FROM OLD.role_id OR
    NEW.is_active IS DISTINCT FROM OLD.is_active
  ) THEN
    RAISE EXCEPTION 'Security violation: administrators cannot modify their own role or active status.';
  END IF;

  -- Only super_admin can change any role or active status
  IF caller_role IS DISTINCT FROM 'super_admin' AND (
    NEW.role_name IS DISTINCT FROM OLD.role_name OR
    NEW.role_id IS DISTINCT FROM OLD.role_id OR
    NEW.is_active IS DISTINCT FROM OLD.is_active
  ) THEN
    RAISE EXCEPTION 'Security violation: only super_admin can modify administrator roles.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_self_role_escalation ON public.admin_profiles;
CREATE TRIGGER trg_prevent_self_role_escalation
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_self_role_escalation();

-- ============================================================================
-- 3. Security Helper Functions for RLS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_admin_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role_name = ANY(allowed_roles)
  );
$$;

-- ============================================================================
-- 4. Hero Sections
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.hero_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow TEXT DEFAULT 'Scholarly Advancement & Research Innovation Forum',
  heading TEXT NOT NULL,
  heading_lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  imagekit_file_id TEXT,
  primary_cta_text TEXT NOT NULL DEFAULT 'Explore Our Services',
  primary_cta_url TEXT NOT NULL DEFAULT '/services',
  secondary_cta_text TEXT NOT NULL DEFAULT 'About SARIF',
  secondary_cta_url TEXT NOT NULL DEFAULT '/about',
  overlay_opacity NUMERIC(3,2) NOT NULL DEFAULT 0.85 CHECK (overlay_opacity >= 0 AND overlay_opacity <= 1),
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hero_sections_status_visible ON public.hero_sections(status, is_visible, display_order);

DROP TRIGGER IF EXISTS trg_hero_sections_updated_at ON public.hero_sections;
CREATE TRIGGER trg_hero_sections_updated_at
  BEFORE UPDATE ON public.hero_sections
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 5. Services
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_number TEXT NOT NULL DEFAULT '01',
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_line_1 TEXT NOT NULL,
  title_line_2 TEXT NOT NULL DEFAULT '',
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL DEFAULT '',
  points JSONB NOT NULL DEFAULT '[]'::jsonb,
  note TEXT,
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  imagekit_file_id TEXT,
  cta_text TEXT NOT NULL DEFAULT 'Explore Service',
  cta_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  display_order INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_status_order ON public.services(status, is_active, display_order);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 7. Academic Activities
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.academic_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image_url TEXT,
  cover_image_alt TEXT,
  cover_imagekit_file_id TEXT,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  icon_name TEXT NOT NULL DEFAULT 'users',
  activity_date DATE,
  location TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  display_order INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activities_status_order ON public.academic_activities(status, display_order);
CREATE INDEX IF NOT EXISTS idx_activities_category ON public.academic_activities(category);

DROP TRIGGER IF EXISTS trg_academic_activities_updated_at ON public.academic_activities;
CREATE TRIGGER trg_academic_activities_updated_at
  BEFORE UPDATE ON public.academic_activities
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 8. Team Members (Founding, Executive, Mentors)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  member_type TEXT NOT NULL DEFAULT 'executive' CHECK (member_type IN ('founding', 'executive', 'mentor')),
  biography TEXT NOT NULL,
  initials TEXT,
  photo_url TEXT,
  photo_alt TEXT,
  imagekit_file_id TEXT,
  email TEXT,
  linkedin_url TEXT,
  orcid_url TEXT,
  google_scholar_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_members_type_active_order ON public.team_members(member_type, is_active, display_order);

DROP TRIGGER IF EXISTS trg_team_members_updated_at ON public.team_members;
CREATE TRIGGER trg_team_members_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 9. Community Applications (Join SARIF Leads)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  country TEXT,
  city TEXT,
  organization TEXT,
  designation TEXT,
  academic_background TEXT,
  area_of_interest TEXT,
  membership_category TEXT NOT NULL,
  message TEXT,
  consent BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'contacted', 'approved', 'rejected', 'converted')),
  source TEXT NOT NULL DEFAULT 'website_modal',
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_apps_status ON public.community_applications(status);
CREATE INDEX IF NOT EXISTS idx_community_apps_created_at ON public.community_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_apps_email ON public.community_applications(email);

DROP TRIGGER IF EXISTS trg_community_applications_updated_at ON public.community_applications;
CREATE TRIGGER trg_community_applications_updated_at
  BEFORE UPDATE ON public.community_applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 10. Contact Enquiries
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  service_interested TEXT,
  message TEXT NOT NULL,
  consent BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'contacted', 'in_progress', 'resolved')),
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_enquiries_status ON public.contact_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_contact_enquiries_created_at ON public.contact_enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_enquiries_email ON public.contact_enquiries(email);

DROP TRIGGER IF EXISTS trg_contact_enquiries_updated_at ON public.contact_enquiries;
CREATE TRIGGER trg_contact_enquiries_updated_at
  BEFORE UPDATE ON public.contact_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 11. Media Assets (ImageKit Metadata)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  url TEXT NOT NULL,
  imagekit_file_id TEXT NOT NULL UNIQUE,
  folder TEXT NOT NULL DEFAULT 'general' CHECK (folder IN ('hero', 'services', 'team', 'activities', 'about', 'general')),
  alt_text TEXT DEFAULT '',
  width INTEGER,
  height INTEGER,
  file_size BIGINT,
  mime_type TEXT,
  uploaded_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets(folder, created_at DESC);

DROP TRIGGER IF EXISTS trg_media_assets_updated_at ON public.media_assets;
CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 13. Website Settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  site_title TEXT NOT NULL DEFAULT 'SARIF | Scholarly Advancement & Research Innovation Forum',
  site_tagline TEXT NOT NULL DEFAULT 'Connect. Create. Protect. Publish. Progress.',
  logo_url TEXT DEFAULT '/images/logo/sarif_logo.png',
  logo_imagekit_file_id TEXT,
  favicon_url TEXT DEFAULT '/favicon.ico',
  contact_email TEXT NOT NULL DEFAULT 'globalresearchpublications809@gmail.com',
  contact_phone TEXT NOT NULL DEFAULT '+91 9906951084',
  office_address TEXT NOT NULL DEFAULT 'Budgam, 191111- Jammu and Kashmir',
  google_maps_url TEXT DEFAULT 'https://maps.google.com/?q=Budgam,191111,Jammu+and+Kashmir',
  linkedin_url TEXT DEFAULT 'https://www.linkedin.com/in/global-research-publications-01871a39b?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  whatsapp_url TEXT DEFAULT 'https://chat.whatsapp.com/IIrMuQvMHqF5DrQMK17qrM',
  twitter_url TEXT,
  youtube_url TEXT,
  footer_description TEXT DEFAULT 'Scholarly Advancement & Research Innovation Forum â€” A multidisciplinary academic platform advancing research, scientific communication, IPR awareness, and data analytics.',
  footer_copyright TEXT DEFAULT 'Â© 2026 SARIF â€” Scholarly Advancement & Research Innovation Forum. All rights reserved.',
  seo_title TEXT DEFAULT 'SARIF | Scholarly Advancement & Research Innovation Forum',
  seo_description TEXT DEFAULT 'Scholarly Advancement & Research Innovation Forum â€” Academic Research, Scientific Writing, Intellectual Property (IPR), Data Analytics & Institutional Platform.',
  og_image_url TEXT DEFAULT '/images/logo/sarif_logo.png',
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_website_settings_updated_at ON public.website_settings;
CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 14. Admin Activity Logs (Audit Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  admin_email TEXT,
  action_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_admin_id ON public.activity_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs(entity_type, action_type);

-- ============================================================================
-- 15. Gallery Categories & Images
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_categories_active_order ON public.gallery_categories(is_active, display_order);

DROP TRIGGER IF EXISTS trg_gallery_categories_updated_at ON public.gallery_categories;
CREATE TRIGGER trg_gallery_categories_updated_at
  BEFORE UPDATE ON public.gallery_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.gallery_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  caption TEXT,
  image_url TEXT NOT NULL,
  image_alt TEXT,
  imagekit_file_id TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_cat_active_order ON public.gallery_images(category_id, is_active, display_order);

DROP TRIGGER IF EXISTS trg_gallery_images_updated_at ON public.gallery_images;
CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
-- ============================================================================
-- SARIF Admin Dashboard & CMS - Row Level Security (RLS) Policies
-- Migration 002: Grants & Strict Least-Privilege Access Control
-- ============================================================================

-- Schema & Table Grants (required for Supabase PostgREST roles)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON public.hero_sections, public.services, public.academic_activities, public.team_members, public.website_settings, public.gallery_categories, public.gallery_images TO anon, authenticated;
GRANT INSERT ON public.community_applications, public.contact_enquiries TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Enable RLS on every table
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. admin_roles
-- ============================================================================
DROP POLICY IF EXISTS "Admins can view roles" ON public.admin_roles;
CREATE POLICY "Admins can view roles"
  ON public.admin_roles FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Super admin manages roles" ON public.admin_roles;
CREATE POLICY "Super admin manages roles"
  ON public.admin_roles FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- ============================================================================
-- 2. admin_profiles
-- ============================================================================
DROP POLICY IF EXISTS "Admins can view own profile" ON public.admin_profiles;
CREATE POLICY "Admins can view own profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.has_admin_role(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Super admin can insert admin profiles" ON public.admin_profiles;
CREATE POLICY "Super admin can insert admin profiles"
  ON public.admin_profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Super admin can update admin profiles" ON public.admin_profiles;
CREATE POLICY "Super admin can update admin profiles"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']) OR id = auth.uid())
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']) OR id = auth.uid());

DROP POLICY IF EXISTS "Super admin can delete admin profiles" ON public.admin_profiles;
CREATE POLICY "Super admin can delete admin profiles"
  ON public.admin_profiles FOR DELETE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']) AND id <> auth.uid());

-- ============================================================================
-- 3. hero_sections
-- ============================================================================
DROP POLICY IF EXISTS "Public can read published visible hero" ON public.hero_sections;
CREATE POLICY "Public can read published visible hero"
  ON public.hero_sections FOR SELECT
  TO anon, authenticated
  USING (status = 'published' AND is_visible = TRUE);

DROP POLICY IF EXISTS "Content admins can read all hero sections" ON public.hero_sections;
CREATE POLICY "Content admins can read all hero sections"
  ON public.hero_sections FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage hero sections" ON public.hero_sections;
CREATE POLICY "Content admins can manage hero sections"
  ON public.hero_sections FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- ============================================================================
-- 4. services
-- ============================================================================
DROP POLICY IF EXISTS "Public can read published active services" ON public.services;
CREATE POLICY "Public can read published active services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (status = 'published' AND is_active = TRUE);

DROP POLICY IF EXISTS "Content admins can read all services" ON public.services;
CREATE POLICY "Content admins can read all services"
  ON public.services FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage services" ON public.services;
CREATE POLICY "Content admins can manage services"
  ON public.services FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- ============================================================================
-- 6. academic_activities
-- ============================================================================
DROP POLICY IF EXISTS "Public can read published activities" ON public.academic_activities;
CREATE POLICY "Public can read published activities"
  ON public.academic_activities FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Content admins can read all activities" ON public.academic_activities;
CREATE POLICY "Content admins can read all activities"
  ON public.academic_activities FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage activities" ON public.academic_activities;
CREATE POLICY "Content admins can manage activities"
  ON public.academic_activities FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- ============================================================================
-- 7. team_members
-- ============================================================================
DROP POLICY IF EXISTS "Public can read active team members" ON public.team_members;
CREATE POLICY "Public can read active team members"
  ON public.team_members FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins can read all team members" ON public.team_members;
CREATE POLICY "Content admins can read all team members"
  ON public.team_members FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Content admins can manage team members" ON public.team_members;
CREATE POLICY "Content admins can manage team members"
  ON public.team_members FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- ============================================================================
-- 8. community_applications (Strictly Private - Lead & Super Admins Only)
-- ============================================================================
DROP POLICY IF EXISTS "Public can submit community applications" ON public.community_applications;
CREATE POLICY "Public can submit community applications"
  ON public.community_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (consent = TRUE);

DROP POLICY IF EXISTS "Lead admins can view community applications" ON public.community_applications;
CREATE POLICY "Lead admins can view community applications"
  ON public.community_applications FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'lead_manager']));

DROP POLICY IF EXISTS "Lead admins can update community applications" ON public.community_applications;
CREATE POLICY "Lead admins can update community applications"
  ON public.community_applications FOR UPDATE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'lead_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'lead_manager']));

DROP POLICY IF EXISTS "Super admin can delete community applications" ON public.community_applications;
CREATE POLICY "Super admin can delete community applications"
  ON public.community_applications FOR DELETE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']));

-- ============================================================================
-- 9. contact_enquiries (Strictly Private - Lead & Super Admins Only)
-- ============================================================================
DROP POLICY IF EXISTS "Public can submit contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Public can submit contact enquiries"
  ON public.contact_enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (consent = TRUE);

DROP POLICY IF EXISTS "Lead admins can view contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Lead admins can view contact enquiries"
  ON public.contact_enquiries FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'lead_manager']));

DROP POLICY IF EXISTS "Lead admins can update contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Lead admins can update contact enquiries"
  ON public.contact_enquiries FOR UPDATE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'lead_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'lead_manager']));

DROP POLICY IF EXISTS "Lead admins can delete contact enquiries" ON public.contact_enquiries;
CREATE POLICY "Lead admins can delete contact enquiries"
  ON public.contact_enquiries FOR DELETE
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'lead_manager']));

-- ============================================================================
-- 10. media_assets
-- ============================================================================
DROP POLICY IF EXISTS "Admins can view media assets" ON public.media_assets;
CREATE POLICY "Admins can view media assets"
  ON public.media_assets FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Content admins can manage media assets" ON public.media_assets;
CREATE POLICY "Content admins can manage media assets"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

-- ============================================================================
-- 12. website_settings
-- ============================================================================
DROP POLICY IF EXISTS "Public can read website settings" ON public.website_settings;
CREATE POLICY "Public can read website settings"
  ON public.website_settings FOR SELECT
  TO anon, authenticated
  USING (site_key = 'default');

DROP POLICY IF EXISTS "Super admin manages website settings" ON public.website_settings;
CREATE POLICY "Super admin manages website settings"
  ON public.website_settings FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- ============================================================================
-- 13. activity_logs
-- ============================================================================
DROP POLICY IF EXISTS "Active admins can insert activity logs" ON public.activity_logs;
CREATE POLICY "Active admins can insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Super admin can read all activity logs" ON public.activity_logs;
CREATE POLICY "Super admin can read all activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']) OR admin_id = auth.uid());
-- ============================================================================
-- SARIF Admin Dashboard & CMS - Seed Data
-- Migration 003: Roles, Existing Founding & Executive Team, Services, Hero,
--                About/Vision/Mission/Membership Content, Activities, Settings
-- ============================================================================

-- 1. Admin Roles
INSERT INTO public.admin_roles (name, display_name, description)
VALUES
  ('super_admin', 'Super Admin', 'Full access to all content, leads, media, website settings, admin users, and audit logs.'),
  ('content_manager', 'Content Manager', 'Manages hero, about, services, academic activities, team members, and media library.'),
  ('lead_manager', 'Lead Manager', 'Manages community membership applications, contact enquiries, lead statuses, and notes.')
ON CONFLICT (name) DO NOTHING;

-- 2. Default Website Settings
INSERT INTO public.website_settings (
  site_key,
  site_title,
  site_tagline,
  logo_url,
  favicon_url,
  contact_email,
  contact_phone,
  office_address,
  google_maps_url,
  linkedin_url,
  whatsapp_url,
  footer_description,
  footer_copyright,
  seo_title,
  seo_description,
  og_image_url
)
VALUES (
  'default',
  'SARIF | Scholarly Advancement & Research Innovation Forum',
  'Connect. Create. Protect. Publish. Progress.',
  '/images/logo/sarif_logo.png',
  '/favicon.ico',
  'globalresearchpublications809@gmail.com',
  '+91 9906951084',
  'Budgam, 191111- Jammu and Kashmir',
  'https://maps.google.com/?q=Budgam,191111,Jammu+and+Kashmir',
  'https://www.linkedin.com/in/global-research-publications-01871a39b?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  'https://chat.whatsapp.com/IIrMuQvMHqF5DrQMK17qrM',
  'Scholarly Advancement & Research Innovation Forum â€” A multidisciplinary academic platform advancing research, scientific communication, IPR awareness, and data analytics.',
  'Â© 2026 SARIF â€” Scholarly Advancement & Research Innovation Forum. All rights reserved.',
  'SARIF | Scholarly Advancement & Research Innovation Forum',
  'Scholarly Advancement & Research Innovation Forum â€” Academic Research, Scientific Writing, Intellectual Property (IPR), Data Analytics & Institutional Platform.',
  '/images/logo/sarif_logo.png'
)
ON CONFLICT (site_key) DO NOTHING;

-- 3. Default Homepage Hero Section
INSERT INTO public.hero_sections (
  id,
  eyebrow,
  heading,
  heading_lines,
  description,
  image_url,
  image_alt,
  primary_cta_text,
  primary_cta_url,
  secondary_cta_text,
  secondary_cta_url,
  overlay_opacity,
  is_visible,
  display_order,
  status,
  published_at
)
SELECT
  '11111111-1111-1111-1111-111111111101'::uuid,
  'Scholarly Advancement & Research Innovation Forum',
  'Scholarly Advancement & Research Innovation Forum (SARIF)',
  '[
    {"text": "Scholarly", "highlight": null},
    {"text": "Advancement &", "highlight": null},
    {"text": "Research Innovation", "highlight": null},
    {"text": "Forum", "highlight": "(SARIF)"}
  ]'::jsonb,
  'A collaborative platform for academic advancement, research support, scientific communication, intellectual property awareness and data analytics.',
  '/images/hero/Sunny Campus Clock Tower Building.png',
  'Sunlit university campus clock tower building surrounded by green trees',
  'Explore Our Services',
  '/services',
  'About SARIF',
  '/about',
  0.85,
  TRUE,
  1,
  'published',
  NOW()
WHERE NOT EXISTS (SELECT 1 FROM public.hero_sections);

-- 5. Existing 5 Services
INSERT INTO public.services (
  service_number,
  slug,
  title,
  title_line_1,
  title_line_2,
  short_description,
  full_description,
  points,
  note,
  image_url,
  image_alt,
  cta_text,
  cta_url,
  is_featured,
  is_active,
  status,
  display_order
)
VALUES
  (
    '01',
    'research-support',
    'Research Support',
    'Research',
    'Support',
    'Structured guidance from research question formulation and protocol design to literature synthesis.',
    'Comprehensive academic mentorship to help scholars refine research questions, structure study protocols, and design rigorous methodologies.',
    '["Research question refinement and objective formulation", "Protocol / synopsis structuring and methodology guidance", "Literature review strategy and evidence synthesis"]'::jsonb,
    'SARIF promotes ethical research design and institutional compliance.',
    '/images/about/research_support.png',
    'Academic research workspace with analytics laptop, stacked reference books, and SARIF mug',
    'Explore Research Support',
    '/services#research-support',
    TRUE,
    TRUE,
    'published',
    1
  ),
  (
    '02',
    'scientific-writing',
    'Scientific Writing',
    'Scientific',
    'Writing',
    'Manuscript development, systematic review guidance, formatting, and journal-readiness review.',
    'Editorial and structural support for original research articles, narrative and systematic reviews, tables, figures, and submission preparedness.',
    '["Original research manuscript development support", "Review article, systematic review and narrative review guidance", "Tables, figures, graphical frameworks and scientific presentation support", "Language editing, formatting and journal-readiness review"]'::jsonb,
    'Journal acceptance, indexing, editorial decisions and publication timelines remain entirely under the control of publishers and journals; no publication outcome is guaranteed.',
    '/images/about/Scientific_Writing.png',
    'Open research article manuscript with editorial pen, checklist, and laptop draft',
    'Explore Scientific Writing',
    '/services#scientific-writing',
    TRUE,
    TRUE,
    'published',
    2
  ),
  (
    '03',
    'intellectual-property',
    'Intellectual Property (IPR)',
    'Intellectual',
    'Property (IPR)',
    'Practical guidance for innovators, faculty, and researchers across copyright, design, and patent processes.',
    'Protecting ideas and innovation through copyright registration guidance, design publication support, prior-art orientation, and patent filing coordination.',
    '["Copyright registration guidance", "Indian design registration / publication support", "Patent landscape and prior-art orientation", "Utility patent drafting and filing support through appropriate professionals", "Patent publication and prosecution-stage coordination", "Innovation documentation and inventor-readiness guidance"]'::jsonb,
    'Patent registration/grant is subject to statutory examination and competent authority decisions; grant cannot be guaranteed.',
    '/images/about/Intellectual_Property.png',
    'Glowing lightbulb under glass dome beside patent application, brass scales, and IPR books',
    'Explore IPR Support',
    '/services#intellectual-property',
    TRUE,
    TRUE,
    'published',
    3
  ),
  (
    '04',
    'data-analytics',
    'Data Analytics',
    'Data',
    'Analytics',
    'Structured quantitative support and hands-on analytical training matched to study design and data type.',
    'Evidence-based statistical analysis including SPSS descriptive and inferential testing, data cleaning, regression guidance, and results interpretation.',
    '["SPSS-based descriptive and inferential analysis", "Data coding, cleaning and variable structuring", "Selection of appropriate statistical tests", "Normality, reliability and association testing", "Regression and multivariable analysis guidance", "Interpretation of outputs, tables and results reporting", "Workshops in research software and statistical reasoning"]'::jsonb,
    'Statistical support will be matched to the study design, research question and data type. Researchers remain responsible for source-data accuracy, ethical approvals and final scientific interpretation.',
    '/images/about/Data_Analytics.png',
    'Data analytics charts on laptop screen and printed statistical reports on wooden desk',
    'Explore Data Analytics',
    '/services#data-analytics',
    TRUE,
    TRUE,
    'published',
    4
  ),
  (
    '05',
    'academic-collaboration',
    'Academic Collaboration',
    'Academic',
    'Collaboration',
    'Connecting faculty, researchers, students, clinicians, and industry experts through structured academic engagement.',
    'Multidisciplinary networks and programmes spanning seminars, webinars, conferences, workshops, and cross-institutional research exchange.',
    '["Seminars, webinars, conferences, workshops and expert interactions", "Collaborative academic activities with individual APTI members and subject experts", "Multidisciplinary mentoring and cross-institutional research exchange", "Joint educational initiatives and capacity-building programmes"]'::jsonb,
    'Formal institutional or association collaborations are represented only after mutual approval and appropriate authorization.',
    '/images/about/Academic_collaborattion.png',
    'Scholars shaking hands over academic partnership books and SARIF mug in a meeting room',
    'Explore Collaborations',
    '/services#academic-collaboration',
    TRUE,
    TRUE,
    'published',
    5
  )
ON CONFLICT (slug) DO NOTHING;

-- 6. Existing 6 Academic Activities
INSERT INTO public.academic_activities (
  title,
  category,
  description,
  icon_name,
  is_featured,
  status,
  display_order
)
SELECT * FROM (
  VALUES
    ('Seminars', 'Seminar', 'Thematic sessions by experts on current academic and research topics.', 'users', TRUE, 'published', 1),
    ('Webinars', 'Webinar', 'Online knowledge-sharing sessions to reach a wider academic community.', 'monitor', TRUE, 'published', 2),
    ('Conferences', 'Conference', 'Multi-disciplinary platforms for presenting research and fostering collaboration.', 'presentation', TRUE, 'published', 3),
    ('Workshops', 'Workshop', 'Hands-on training on research methods, scientific writing, data analysis and more.', 'graduation', TRUE, 'published', 4),
    ('Expert Interactions', 'Expert Interaction', 'Focused discussions with academicians, industry experts and subject specialists.', 'message', FALSE, 'published', 5),
    ('Capacity Building', 'Capacity Building', 'Programmes to strengthen research, publication and innovation skills.', 'trending', FALSE, 'published', 6)
) AS v(title, category, description, icon_name, is_featured, status, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.academic_activities);

-- 7. Existing Founding & Executive / Mentor Team Members
INSERT INTO public.team_members (
  slug,
  name,
  designation,
  member_type,
  biography,
  initials,
  photo_url,
  photo_alt,
  is_featured,
  is_active,
  display_order
)
VALUES
  (
    'abrar-ahmad-zargar',
    'Mr. Abrar Ahmad Zargar',
    'Founder & Director',
    'founding',
    'Leading SARIF with a vision to strengthen research, collaboration and responsible academic advancement.',
    'AZ',
    '/images/team/Abrar_Ahmad_Zargar.png',
    'Portrait of Mr. Abrar Ahmad Zargar, Founder & Director of SARIF',
    TRUE,
    TRUE,
    1
  ),
  (
    'sameer-ul-mushtaq',
    'Mr. Sameer Ul Mushtaq',
    'Co-Founder',
    'founding',
    'Committed to building an inclusive academic network that promotes learning, innovation and scholarly impact.',
    'SM',
    '/images/team/Sameer_Ul_Mushtaq.png',
    'Portrait of Mr. Sameer Ul Mushtaq, Co-Founder of SARIF',
    TRUE,
    TRUE,
    2
  ),
  (
    'gourab-raina',
    'Mr. Gourab Raina',
    'President',
    'executive',
    'Providing strategic direction and overall leadership to SARIF.',
    'GR',
    '/images/team/Gourab_Raina.png',
    'Portrait of Mr. Gourab Raina, President of SARIF',
    TRUE,
    TRUE,
    3
  ),
  (
    'mohd-ishaq-geer',
    'Prof. (Dr.) Mohd Ishaq Geer',
    'Scientific Advisor Head',
    'mentor',
    'Academic guidance and scientific oversight for research initiatives.',
    'IG',
    NULL,
    'Prof. (Dr.) Mohd Ishaq Geer, Scientific Advisor Head',
    TRUE,
    TRUE,
    4
  ),
  (
    'suhail-ahmad',
    'Mr. Suhail Ahmad',
    'Director â€“ IPR & Innovation',
    'executive',
    'Leading IP awareness, innovation support and related academic programmes.',
    'SA',
    '/images/team/Suhail_Ahmad.png',
    'Portrait of Mr. Suhail Ahmad, Director â€“ IPR & Innovation',
    FALSE,
    TRUE,
    5
  ),
  (
    'shivam-malhotra',
    'Mr. Shivam Malhotra',
    'General Secretary',
    'executive',
    'Coordinating organisational activities and ensuring effective execution.',
    'SM',
    '/images/team/Shivam_Malhotra.png',
    'Portrait of Mr. Shivam Malhotra, General Secretary',
    FALSE,
    TRUE,
    6
  ),
  (
    'sukhbir-singh',
    'Mr. Sukhbir Singh',
    'Joint Secretary',
    'executive',
    'Supporting operational coordination and member engagement.',
    'SS',
    '/images/team/Sukhbir_Singh.png',
    'Portrait of Mr. Sukhbir Singh, Joint Secretary',
    FALSE,
    TRUE,
    7
  ),
  (
    'hardik-kumar',
    'Mr. Hardik Kumar',
    'Academic Events Coordinator',
    'executive',
    'Planning and managing seminars, workshops, and academic events.',
    'HK',
    NULL,
    'Mr. Hardik Kumar, Academic Events Coordinator',
    FALSE,
    TRUE,
    8
  ),
  (
    'arvind-kumar',
    'Mr. Arvind Kumar',
    'Professional Collaboration Coordinator',
    'executive',
    'Facilitating academic and industry collaborations and strategic partnerships.',
    'AK',
    '/images/team/Arvind_Kumar.png',
    'Portrait of Mr. Arvind Kumar, Professional Collaboration Coordinator',
    FALSE,
    TRUE,
    9
  )
ON CONFLICT (slug) DO NOTHING;

-- 7. Gallery Categories & 20 Media Images
INSERT INTO public.gallery_categories (name, slug, description, display_order, is_active)
VALUES
  ('Academic Seminars', 'academic-seminars', 'Keynote sessions, symposiums, and scholarly lectures.', 1, TRUE),
  ('Research Workshops', 'research-workshops', 'Hands-on methodology, scientific writing, and data analytics training.', 2, TRUE),
  ('Campus & Scholars', 'campus-scholars', 'Academic community moments, research scholars, and faculty interactions.', 3, TRUE),
  ('Collaborations & Events', 'collaborations-events', 'Institutional partnerships, IPR awareness, and annual gatherings.', 4, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.gallery_images (category_id, title, caption, image_url, image_alt, display_order, is_active)
SELECT cat.id, v.title, v.caption, v.image_url, v.image_alt, v.display_order, TRUE
FROM (
  VALUES
    ('academic-seminars', 'Inaugural Academic Seminar', 'Opening scholarly address on multidisciplinary research advancement.', '/images/media_img/img1.webp', 'SARIF inaugural academic seminar session', 1),
    ('academic-seminars', 'Keynote Research Symposium', 'Faculty and scholars engaging in evidence-based scientific dialogue.', '/images/media_img/img2.webp', 'SARIF keynote research symposium', 2),
    ('academic-seminars', 'Panel Discussion on Innovation', 'Experts discussing translational research and academic leadership.', '/images/media_img/img3.webp', 'SARIF panel discussion on research innovation', 3),
    ('academic-seminars', 'Scholarly Presentation Forum', 'Research scholars presenting findings to academic peers.', '/images/media_img/img4.webp', 'SARIF scholarly presentation forum', 4),
    ('academic-seminars', 'Academic Excellence Conclave', 'Interactive Q&A during the SARIF academic seminar series.', '/images/media_img/img5.webp', 'SARIF academic excellence conclave', 5),
    ('research-workshops', 'Scientific Writing Workshop', 'Structured manuscript drafting and peer-review readiness training.', '/images/media_img/img6.webp', 'SARIF scientific writing workshop', 6),
    ('research-workshops', 'Data Analytics & SPSS Lab', 'Hands-on quantitative analysis and statistical interpretation session.', '/images/media_img/img7.webp', 'SARIF data analytics and SPSS workshop', 7),
    ('research-workshops', 'Literature Synthesis Clinic', 'Systematic review methodology and citation rigour training.', '/images/media_img/img8.webp', 'SARIF literature synthesis workshop', 8),
    ('research-workshops', 'IPR & Patent Orientation', 'Intellectual property rights, copyright, and patent filing guidance.', '/images/media_img/img9.webp', 'SARIF IPR and patent orientation workshop', 9),
    ('research-workshops', 'Research Protocol Design', 'Formulating clear research questions and study methodologies.', '/images/media_img/img10.webp', 'SARIF research protocol design session', 10),
    ('campus-scholars', 'Scholars Collaborative Circle', 'Researchers exchanging ideas across academic disciplines.', '/images/media_img/img11.webp', 'SARIF scholars collaborative circle', 11),
    ('campus-scholars', 'Mentorship & Guidance Meet', 'Senior academic advisors mentoring early-career researchers.', '/images/media_img/img12.webp', 'SARIF mentorship and guidance meet', 12),
    ('campus-scholars', 'Campus Research Dialogue', 'Interactive academic exchange on campus.', '/images/media_img/img13.webp', 'SARIF campus research dialogue', 13),
    ('campus-scholars', 'Young Investigators Forum', 'Supporting postgraduate and doctoral scholars in publication goals.', '/images/media_img/img14.webp', 'SARIF young investigators forum', 14),
    ('campus-scholars', 'Academic Community Gathering', 'SARIF members collaborating on upcoming scholarly initiatives.', '/images/media_img/img15.webp', 'SARIF academic community gathering', 15),
    ('collaborations-events', 'Institutional Partnership Meet', 'Building cross-institutional networks for joint research.', '/images/media_img/img16.webp', 'SARIF institutional partnership meet', 16),
    ('collaborations-events', 'Multidisciplinary Exchange', 'Connecting clinicians, educators, and industry specialists.', '/images/media_img/img17.webp', 'SARIF multidisciplinary academic exchange', 17),
    ('collaborations-events', 'Capacity Building Programme', 'Advancing research and innovation skills across institutions.', '/images/media_img/img18.webp', 'SARIF capacity building programme', 18),
    ('collaborations-events', 'Annual Research Showcase', 'Celebrating scholarly milestones and collaborative outcomes.', '/images/media_img/img19.webp', 'SARIF annual research showcase', 19),
    ('collaborations-events', 'Closing Felicitation Ceremony', 'Recognizing contributors and mentors at SARIF events.', '/images/media_img/img20.webp', 'SARIF closing felicitation ceremony', 20)
) AS v(cat_slug, title, caption, image_url, image_alt, display_order)
JOIN public.gallery_categories cat ON cat.slug = v.cat_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.gallery_images gi WHERE gi.image_url = v.image_url
);

-- RLS Policies for Gallery
DROP POLICY IF EXISTS "Public can read active gallery categories" ON public.gallery_categories;
CREATE POLICY "Public can read active gallery categories"
  ON public.gallery_categories FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins manage gallery categories" ON public.gallery_categories;
CREATE POLICY "Content admins manage gallery categories"
  ON public.gallery_categories FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

DROP POLICY IF EXISTS "Public can read active gallery images" ON public.gallery_images;
CREATE POLICY "Public can read active gallery images"
  ON public.gallery_images FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Content admins manage gallery images" ON public.gallery_images;
CREATE POLICY "Content admins manage gallery images"
  ON public.gallery_images FOR ALL
  TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'content_manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'content_manager']));

