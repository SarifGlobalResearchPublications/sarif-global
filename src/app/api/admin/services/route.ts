import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: NextRequest) {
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

  const title =
    sanitizeText(body.title, 160) ||
    [sanitizeText(body.title_line_1, 80), sanitizeText(body.title_line_2, 80)]
      .filter(Boolean)
      .join(" ")
      .trim();
  const rawSlug = sanitizeText(body.slug, 120) || title;
  const slug = rawSlug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  const shortDescription = sanitizeText(body.short_description, 500) || title;
  const imageUrl =
    sanitizeUrl(body.image_url) || "/images/about/research_support.png";

  if (!title || !slug) {
    return NextResponse.json(
      { error: "Service title is required." },
      { status: 400 }
    );
  }

  const points = Array.isArray(body.points)
    ? body.points.map((p) => sanitizeText(p, 300)).filter(Boolean)
    : [];

  const titleParts = title.split(/\s+/).filter(Boolean);
  const resolvedLine1 = titleParts[0] || title;
  const resolvedLine2 = titleParts.slice(1).join(" ");

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("services")
    .insert({
      service_number: sanitizeText(body.service_number, 10) || "01",
      slug,
      title,
      title_line_1: resolvedLine1,
      title_line_2: resolvedLine2,
      short_description: shortDescription,
      full_description: sanitizeText(body.full_description, 3000),
      points,
      note: sanitizeText(body.note, 600) || null,
      image_url: imageUrl,
      image_alt: sanitizeText(body.image_alt, 300) || title,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
      cta_text: sanitizeText(body.cta_text, 80) || "Explore Service",
      cta_url: sanitizeUrl(body.cta_url) || `/services#${slug}`,
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
      status: body.status === "draft" ? "draft" : "published",
      display_order: Number(body.display_order) || 1,
      created_by: auth.admin.id,
      updated_by: auth.admin.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "create",
    entityType: "services",
    entityId: data.id,
    summary: `Created service "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ item: data }, { status: 201 });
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

  const supabase = createSupabaseAdminClient();

  // Batch reorder support
  if (Array.isArray(body.reorder)) {
    const updates = body.reorder as Array<{ id: string; display_order: number }>;
    for (const row of updates) {
      if (row.id) {
        await supabase
          .from("services")
          .update({
            display_order: Number(row.display_order) || 1,
            updated_by: auth.admin.id,
          })
          .eq("id", row.id);
      }
    }
    await logAdminActivity({
      adminId: auth.admin.id,
      adminEmail: auth.admin.email,
      actionType: "reorder",
      entityType: "services",
      summary: "Reordered services display sequence",
      ipAddress: getClientIp(request),
    });
    revalidatePath("/");
    revalidatePath("/services");
    return NextResponse.json({ success: true });
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }

  const title =
    sanitizeText(body.title, 160) ||
    [sanitizeText(body.title_line_1, 80), sanitizeText(body.title_line_2, 80)]
      .filter(Boolean)
      .join(" ")
      .trim();
  const slug = (sanitizeText(body.slug, 120) || title)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  const shortDescription = sanitizeText(body.short_description, 500) || title;

  if (!title || !slug) {
    return NextResponse.json(
      { error: "Service title is required." },
      { status: 400 }
    );
  }

  const titleParts = title.split(/\s+/).filter(Boolean);
  const resolvedLine1 = titleParts[0] || title;
  const resolvedLine2 = titleParts.slice(1).join(" ");

  const points = Array.isArray(body.points)
    ? body.points.map((p) => sanitizeText(p, 300)).filter(Boolean)
    : [];

  const { data, error } = await supabase
    .from("services")
    .update({
      service_number: sanitizeText(body.service_number, 10) || "01",
      slug,
      title,
      title_line_1: resolvedLine1,
      title_line_2: resolvedLine2,
      short_description: shortDescription,
      full_description: sanitizeText(body.full_description, 3000),
      points,
      note: sanitizeText(body.note, 600) || null,
      image_url: sanitizeUrl(body.image_url) || "/images/about/research_support.png",
      image_alt: sanitizeText(body.image_alt, 300) || title,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
      cta_text: sanitizeText(body.cta_text, 80) || "Explore Service",
      cta_url: sanitizeUrl(body.cta_url) || `/services#${slug}`,
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
      status: body.status === "draft" ? "draft" : "published",
      display_order: Number(body.display_order) || 1,
      updated_by: auth.admin.id,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "services",
    entityId: id,
    summary: `Updated service "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("services")
    .select("title")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "services",
    entityId: id,
    summary: `Deleted service "${existing?.title ?? id}"`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true });
}
