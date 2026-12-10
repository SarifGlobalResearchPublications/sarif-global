import { createClient } from "@supabase/supabase-js";
import {
  DEFAULT_ANNOUNCEMENT_SETTINGS,
  isAnnouncementNew,
  isHomePosition,
} from "@/lib/announcements";
import type {
  AcademicActivityRecord,
  AnnouncementRecord,
  AnnouncementSettings,
  LiveAnnouncement,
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

/** Homepage section settings (visibility + how many to show). */
export async function getAnnouncementSettings(): Promise<AnnouncementSettings> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return DEFAULT_ANNOUNCEMENT_SETTINGS;

    const { data, error } = await supabase
      .from("announcement_settings")
      .select(
        "show_on_home, home_count, home_layout, home_position, eyebrow, heading_plain, heading_highlight, subtitle, page_heading_plain, page_heading_highlight, page_subtitle"
      )
      .eq("site_key", "default")
      .maybeSingle();

    if (error || !data) return DEFAULT_ANNOUNCEMENT_SETTINGS;
    const d = DEFAULT_ANNOUNCEMENT_SETTINGS;
    return {
      show_on_home: data.show_on_home !== false,
      home_count: Math.min(12, Math.max(1, Number(data.home_count) || 5)),
      home_layout: data.home_layout === "grid" ? "grid" : "featured",
      home_position: isHomePosition(data.home_position)
        ? data.home_position
        : d.home_position,
      eyebrow: data.eyebrow ?? d.eyebrow,
      heading_plain: data.heading_plain ?? d.heading_plain,
      heading_highlight: data.heading_highlight ?? d.heading_highlight,
      subtitle: data.subtitle ?? d.subtitle,
      page_heading_plain: data.page_heading_plain ?? d.page_heading_plain,
      page_heading_highlight:
        data.page_heading_highlight ?? d.page_heading_highlight,
      page_subtitle: data.page_subtitle ?? d.page_subtitle,
    };
  } catch {
    return DEFAULT_ANNOUNCEMENT_SETTINGS;
  }
}

/** Optional filters for the public announcements list. */
export interface AnnouncementFilters {
  /** Free-text search in title and summary (already sanitised). */
  q?: string;
  /** Exact badge label, e.g. "Event". */
  badge?: string;
}

/**
 * A slice of live announcements (RLS already hides drafts, scheduled and
 * expired ones), pinned first, then newest first. `from`/`to` are row
 * offsets, so callers can size pages freely.
 */
export async function getLiveAnnouncementsRange(
  from: number,
  to: number,
  filters: AnnouncementFilters = {}
): Promise<{ items: LiveAnnouncement[]; total: number }> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase || to < from) return { items: [], total: 0 };

    let query = supabase
      .from("announcements")
      .select("*", { count: "exact" })
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false });

    if (filters.badge) query = query.eq("badge_label", filters.badge);
    if (filters.q) {
      // The caller strips characters that have meaning in PostgREST filters.
      query = query.or(`title.ilike.*${filters.q}*,summary.ilike.*${filters.q}*`);
    }

    const { data, error, count } = await query.range(Math.max(0, from), to);

    if (error || !data) return { items: [], total: 0 };
    const now = Date.now();
    return {
      items: (data as AnnouncementRecord[]).map((a) => ({
        ...a,
        is_new: isAnnouncementNew(a, now),
      })),
      total: count ?? data.length,
    };
  } catch {
    return { items: [], total: 0 };
  }
}

/** One page of live announcements (pages are counted from 1). */
export async function getLiveAnnouncements(
  page: number,
  pageSize: number
): Promise<{ items: LiveAnnouncement[]; total: number }> {
  const from = Math.max(0, (page - 1) * pageSize);
  return getLiveAnnouncementsRange(from, from + pageSize - 1);
}

/** Badge labels in use on live announcements, with how many use each. */
export async function getLiveAnnouncementBadges(): Promise<
  { label: string; count: number }[]
> {
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("announcements")
      .select("badge_label")
      .not("badge_label", "is", null)
      .limit(1000);

    if (error || !data) return [];
    const counts = new Map<string, number>();
    for (const row of data as { badge_label: string | null }[]) {
      const label = row.badge_label?.trim();
      if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  } catch {
    return [];
  }
}

export async function getAnnouncementBySlug(
  slug: string
): Promise<LiveAnnouncement | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 90) return null;
  try {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return null;
    const item = data as AnnouncementRecord;
    return { ...item, is_new: isAnnouncementNew(item) };
  } catch {
    return null;
  }
}
