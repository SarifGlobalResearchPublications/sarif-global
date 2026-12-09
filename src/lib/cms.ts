import { createClient } from "@supabase/supabase-js";
import type {
  AcademicActivityRecord,
  CertificateRecord,
  GalleryCategoryRecord,
  GalleryImageRecord,
  HeroSectionData,
  ImpactMetricRecord,
  ImpactSectionSettings,
  LinkedInPostRecord,
  ScholarReviewRecord,
  ServiceRecord,
  TeamMemberRecord,
  WebsiteSettingsRecord,
} from "@/types/cms";

function getPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getPublishedHero(): Promise<HeroSectionData | null> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("hero_sections")
      .select("*")
      .eq("status", "published")
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as HeroSectionData;
  } catch {
    return null;
  }
}

export async function getPublishedServices(): Promise<ServiceRecord[] | null> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("status", "published")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return null;
    return data as ServiceRecord[];
  } catch {
    return null;
  }
}

export async function getPublishedActivities(): Promise<
  AcademicActivityRecord[] | null
> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("academic_activities")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return null;
    return data as AcademicActivityRecord[];
  } catch {
    return null;
  }
}

export async function getPublishedTeamMembers(): Promise<
  TeamMemberRecord[] | null
> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return null;
    return data as TeamMemberRecord[];
  } catch {
    return null;
  }
}

export async function getWebsiteSettings(): Promise<WebsiteSettingsRecord | null> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("website_settings")
      .select("*")
      .eq("site_key", "default")
      .maybeSingle();

    if (error || !data) return null;
    return data as WebsiteSettingsRecord;
  } catch {
    return null;
  }
}

export async function getPublishedGallery(): Promise<{
  categories: GalleryCategoryRecord[];
  images: GalleryImageRecord[];
}> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return { categories: [], images: [] };

    const [catRes, imgRes] = await Promise.all([
      supabase
        .from("gallery_categories")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("gallery_images")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .order("display_order", { ascending: true }),
    ]);

    return {
      categories: (catRes.data as GalleryCategoryRecord[]) ?? [],
      images: (imgRes.data as GalleryImageRecord[]) ?? [],
    };
  } catch {
    return { categories: [], images: [] };
  }
}

/**
 * Approved reviews from the database, newest first.
 * Returns null only when the database cannot be reached or queried, so the
 * caller can fall back to the built-in reviews. An empty array means "reached
 * the database, nothing approved" and must be shown as-is.
 */
export async function getApprovedScholarReviews(): Promise<
  ScholarReviewRecord[] | null
> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("scholar_reviews")
      .select(
        "id, name, role, discipline, rating, quote, outcome, status, created_at, updated_at"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(24);

    if (error || !data) return null;
    return data as ScholarReviewRecord[];
  } catch {
    return null;
  }
}

/** Active certificates for the homepage carousel (empty when none or on error). */
export async function getActiveCertificates(): Promise<CertificateRecord[]> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .limit(60);

    if (error || !data) return [];
    return data as CertificateRecord[];
  } catch {
    return [];
  }
}

export interface ImpactSectionData {
  settings: ImpactSectionSettings | null;
  metrics: ImpactMetricRecord[];
}

/**
 * Impact section content from the database. Returns null only when the
 * database cannot be reached, so the caller can fall back to built-in text.
 */
export async function getImpactSection(): Promise<ImpactSectionData | null> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const [metricsRes, settingsRes] = await Promise.all([
      supabase
        .from("impact_metrics")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true })
        .limit(12),
      supabase
        .from("impact_section_settings")
        .select("*")
        .eq("site_key", "default")
        .maybeSingle(),
    ]);

    if (metricsRes.error || !metricsRes.data) return null;
    return {
      settings: settingsRes.error
        ? null
        : ((settingsRes.data as ImpactSectionSettings | null) ?? null),
      metrics: metricsRes.data as ImpactMetricRecord[],
    };
  } catch {
    return null;
  }
}

/**
 * Active LinkedIn posts for the homepage feed. Returns null only when the
 * database cannot be reached (caller falls back to built-in posts); an empty
 * array means "reached, nothing visible" and hides the feed.
 */
export async function getActiveLinkedInPosts(): Promise<
  LinkedInPostRecord[] | null
> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("linkedin_posts")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .limit(40);

    if (error || !data) return null;
    return data as LinkedInPostRecord[];
  } catch {
    return null;
  }
}

/** Whether the LinkedIn section is switched on. Defaults to true if unknown. */
export async function getLinkedInFeedVisible(): Promise<boolean> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return true;

    const { data, error } = await supabase
      .from("linkedin_feed_settings")
      .select("is_visible")
      .eq("site_key", "default")
      .maybeSingle();

    if (error || !data) return true;
    return data.is_visible !== false;
  } catch {
    return true;
  }
}
