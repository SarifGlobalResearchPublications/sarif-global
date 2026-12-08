import { createClient } from "@supabase/supabase-js";
import type {
  AcademicActivityRecord,
  GalleryCategoryRecord,
  GalleryImageRecord,
  HeroSectionData,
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
