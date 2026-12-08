import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { buildHeroHeadingLines } from "@/lib/hero";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("hero_sections")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  const heading = sanitizeText(body.heading, 240);
  const description = sanitizeText(body.description, 1200);
  const imageUrl = sanitizeUrl(body.image_url);
  const imageAlt = sanitizeText(body.image_alt, 300);

  if (!heading || !description || !imageUrl) {
    return NextResponse.json(
      { error: "Heading, description, and hero image URL are required." },
      { status: 400 }
    );
  }

  const status = body.status === "draft" ? "draft" : "published";
  const overlayNum = Number(body.overlay_opacity ?? 0.85);
  const overlayOpacity = Number.isFinite(overlayNum)
    ? Math.min(1, Math.max(0, overlayNum))
    : 0.85;

  const payload = {
    eyebrow: null,
    heading,
    heading_lines: buildHeroHeadingLines(heading),
    description,
    image_url: imageUrl,
    image_alt: imageAlt || heading,
    imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
    primary_cta_text: sanitizeText(body.primary_cta_text, 80) || "Explore Our Services",
    primary_cta_url: sanitizeUrl(body.primary_cta_url) || "/services",
    secondary_cta_text: sanitizeText(body.secondary_cta_text, 80) || "About SARIF",
    secondary_cta_url: sanitizeUrl(body.secondary_cta_url) || "/about",
    overlay_opacity: overlayOpacity,
    is_visible: body.is_visible !== false,
    display_order: Number(body.display_order) || 1,
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
    updated_by: auth.admin.id,
  };

  const supabase = createSupabaseAdminClient();
  const result = id
    ? await supabase
        .from("hero_sections")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single()
    : await supabase
        .from("hero_sections")
        .insert({ ...payload, created_by: auth.admin.id })
        .select("*")
        .single();

  if (result.error) {
    return NextResponse.json({ error: result.error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: status === "published" ? "publish" : "update",
    entityType: "hero_sections",
    entityId: result.data.id,
    summary: `Updated hero section (${status})`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");

  return NextResponse.json({ item: result.data });
}
