import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { BADGE_COLORS, slugifyTitle } from "@/lib/announcements";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AnnouncementBadgeColor } from "@/types/cms";

const ROLES = ["super_admin", "content_manager"] as const;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; error: string };

/** Like sanitizeText, but keeps line breaks so paragraphs survive. */
function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function revalidatePublicPages() {
  revalidatePath("/");
  revalidatePath("/announcements", "layout");
}

function parseAnnouncement(body: Record<string, unknown>): ParseResult {
  const title = sanitizeText(body.title, 180);
  if (title.length < 3) {
    return { ok: false, error: "Please enter a title (at least 3 characters)." };
  }

  const summary = sanitizeText(body.summary, 320);
  const text = sanitizeMultiline(body.body, 8000);
  if (!summary && !text) {
    return { ok: false, error: "Please add a short summary or the full details." };
  }

  // Image is optional: uploaded (https) or bundled with the site (/images/...).
  const imageUrl = sanitizeUrl(body.image_url);
  if (imageUrl) {
    const hosted = /^https:\/\//i.test(imageUrl);
    const local = /^\/images\/[\w./-]+$/.test(imageUrl) && !imageUrl.includes("..");
    if (!hosted && !local) {
      return { ok: false, error: "The image link is not valid. Please re-upload it." };
    }
  }

  // Button link: a page on this site ("/membership") or an http(s) URL.
  const linkUrl = sanitizeUrl(body.link_url);
  if (linkUrl) {
    const internal = linkUrl.startsWith("/") && !linkUrl.startsWith("//");
    const external = /^https?:\/\//i.test(linkUrl);
    if (!internal && !external) {
      return {
        ok: false,
        error: "Button link must start with / (a site page) or https://.",
      };
    }
  }

  const badgeColor = BADGE_COLORS.includes(body.badge_color as AnnouncementBadgeColor)
    ? (body.badge_color as AnnouncementBadgeColor)
    : "gold";

  const publishedAt = parseDate(body.published_at) ?? new Date();
  const expiresAt = parseDate(body.expires_at);
  if (expiresAt && expiresAt <= publishedAt) {
    return { ok: false, error: "Expiry date must be after the publish date." };
  }

  const newDays = Math.trunc(Number(body.new_badge_days));

  return {
    ok: true,
    values: {
      title,
      summary: summary || null,
      body: text || null,
      image_url: imageUrl || null,
      image_alt: imageUrl ? sanitizeText(body.image_alt, 300) || title : null,
      imagekit_file_id: imageUrl
        ? sanitizeText(body.imagekit_file_id, 120) || null
        : null,
      badge_label: sanitizeText(body.badge_label, 30) || null,
      badge_color: badgeColor,
      show_new_badge: body.show_new_badge !== false,
      new_badge_days: Math.min(365, Math.max(1, newDays || 7)),
      link_url: linkUrl || null,
      link_label: linkUrl ? sanitizeText(body.link_label, 40) || "Learn more" : null,
      is_pinned: body.is_pinned === true,
      is_published: body.is_published !== false,
      published_at: publishedAt.toISOString(),
      expires_at: expiresAt ? expiresAt.toISOString() : null,
    },
  };
}

async function readJson(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

export async function GET() {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json(
      { error: "Failed to load announcements." },
      { status: 500 }
    );
  }
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await readJson(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = parseAnnouncement(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const base = slugifyTitle(String(parsed.values.title));

  // The slug gets a random suffix so two announcements never collide.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const slug = `${base}-${randomBytes(3).toString("hex")}`;
    const { data, error } = await supabase
      .from("announcements")
      .insert({
        ...parsed.values,
        slug,
        created_by: auth.admin.id,
        updated_by: auth.admin.id,
      })
      .select("*")
      .single();

    if (error?.code === "23505") continue; // unique violation: retry slug
    if (error || !data) {
      return NextResponse.json(
        { error: "Failed to save announcement." },
        { status: 500 }
      );
    }

    await logAdminActivity({
      adminId: auth.admin.id,
      adminEmail: auth.admin.email,
      actionType: "create",
      entityType: "announcements",
      entityId: data.id,
      summary: `Added announcement "${data.title}"`,
      ipAddress: getClientIp(request),
    });

    revalidatePublicPages();
    return NextResponse.json({ item: data }, { status: 201 });
  }

  return NextResponse.json(
    { error: "Failed to save announcement. Please try again." },
    { status: 500 }
  );
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await readJson(request);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!body || !UUID_RE.test(id)) {
    return NextResponse.json(
      { error: "Announcement ID and payload are required." },
      { status: 400 }
    );
  }

  const parsed = parseAnnouncement(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // The slug is kept on edit so shared links keep working.
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("announcements")
    .update({ ...parsed.values, updated_by: auth.admin.id })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update announcement." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "announcements",
    entityId: id,
    summary: `Updated announcement "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePublicPages();
  return NextResponse.json({ item: data });
}

/** Quick toggles from the list: publish/unpublish and pin/unpin. */
export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await readJson(request);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!body || !UUID_RE.test(id)) {
    return NextResponse.json(
      { error: "Announcement ID is required." },
      { status: 400 }
    );
  }

  const changes: Record<string, boolean> = {};
  if (typeof body.is_published === "boolean") changes.is_published = body.is_published;
  if (typeof body.is_pinned === "boolean") changes.is_pinned = body.is_pinned;
  if (Object.keys(changes).length === 0) {
    return NextResponse.json({ error: "Nothing to change." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("announcements")
    .update({ ...changes, updated_by: auth.admin.id })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update announcement." },
      { status: 500 }
    );
  }

  const what =
    "is_published" in changes
      ? changes.is_published
        ? "Published"
        : "Unpublished"
      : changes.is_pinned
      ? "Pinned"
      : "Unpinned";

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "announcements",
    entityId: id,
    summary: `${what} announcement "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePublicPages();
  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!UUID_RE.test(id)) {
    return NextResponse.json(
      { error: "Announcement ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("announcements")
    .select("title")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Failed to delete announcement." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "announcements",
    entityId: id,
    summary: `Removed announcement "${existing?.title ?? id}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePublicPages();
  return NextResponse.json({ success: true });
}
