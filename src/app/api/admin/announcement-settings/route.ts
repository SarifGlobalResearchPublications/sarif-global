import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import {
  DEFAULT_ANNOUNCEMENT_SETTINGS,
  SETTINGS_TEXT_LIMITS,
  isHomePosition,
} from "@/lib/announcements";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AnnouncementSettings } from "@/types/cms";

const ROLES = ["super_admin", "content_manager"] as const;

const COLUMNS =
  "show_on_home, home_count, home_layout, home_position, eyebrow, heading_plain, heading_highlight, subtitle, page_heading_plain, page_heading_highlight, page_subtitle";

type TextKey = keyof typeof SETTINGS_TEXT_LIMITS;
const TEXT_KEYS = Object.keys(SETTINGS_TEXT_LIMITS) as TextKey[];

type ParseResult =
  | { ok: true; values: AnnouncementSettings }
  | { ok: false; error: string };

function parseSettings(body: Record<string, unknown>): ParseResult {
  const count = Math.trunc(Number(body.home_count));
  if (typeof body.show_on_home !== "boolean") {
    return { ok: false, error: "show_on_home must be true or false." };
  }
  if (!Number.isFinite(count) || count < 1 || count > 12) {
    return { ok: false, error: "Homepage count must be between 1 and 12." };
  }
  if (body.home_layout !== "featured" && body.home_layout !== "grid") {
    return { ok: false, error: "Layout must be featured or grid." };
  }
  if (!isHomePosition(body.home_position)) {
    return { ok: false, error: "Please choose a valid position on the homepage." };
  }

  const text = {} as Record<TextKey, string>;
  for (const key of TEXT_KEYS) {
    text[key] = sanitizeText(body[key], SETTINGS_TEXT_LIMITS[key]);
  }
  if (!text.eyebrow) {
    return { ok: false, error: "The small label above the heading is required." };
  }
  if (!text.heading_plain && !text.heading_highlight) {
    return { ok: false, error: "The homepage heading cannot be empty." };
  }
  if (!text.page_heading_plain && !text.page_heading_highlight) {
    return { ok: false, error: "The Announcements page heading cannot be empty." };
  }

  return {
    ok: true,
    values: {
      show_on_home: body.show_on_home,
      home_count: count,
      home_layout: body.home_layout,
      home_position: body.home_position,
      ...text,
    },
  };
}

export async function GET() {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("announcement_settings")
    .select(COLUMNS)
    .eq("site_key", "default")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to load announcement settings." },
      { status: 500 }
    );
  }
  return NextResponse.json({ ...DEFAULT_ANNOUNCEMENT_SETTINGS, ...(data ?? {}) });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = parseSettings(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("announcement_settings")
    .upsert(
      { site_key: "default", ...parsed.values, updated_by: auth.admin.id },
      { onConflict: "site_key" }
    )
    .select(COLUMNS)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save announcement settings." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "announcement_settings",
    entityId: "default",
    summary: `Updated announcement section settings (${
      parsed.values.show_on_home
        ? `showing ${parsed.values.home_count} on the homepage`
        : "hidden from the homepage"
    })`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/announcements", "layout");
  return NextResponse.json({ success: true, ...data });
}
