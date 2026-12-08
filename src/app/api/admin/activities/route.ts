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
    .from("academic_activities")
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

  const title = sanitizeText(body.title, 180);
  const category = sanitizeText(body.category, 80);
  const description = sanitizeText(body.description, 2000);

  if (!title || !category || !description) {
    return NextResponse.json(
      { error: "Title, category, and description are required." },
      { status: 400 }
    );
  }

  const status =
    body.status === "draft" || body.status === "archived"
      ? body.status
      : "published";

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("academic_activities")
    .insert({
      title,
      category,
      description,
      cover_image_url: sanitizeUrl(body.cover_image_url) || null,
      cover_image_alt: sanitizeText(body.cover_image_alt, 300) || title,
      cover_imagekit_file_id:
        sanitizeText(body.cover_imagekit_file_id, 120) || null,
      gallery_images: Array.isArray(body.gallery_images)
        ? body.gallery_images
        : [],
      icon_name: sanitizeText(body.icon_name, 40) || "users",
      activity_date:
        typeof body.activity_date === "string" && body.activity_date
          ? body.activity_date
          : null,
      location: sanitizeText(body.location, 160) || null,
      is_featured: Boolean(body.is_featured),
      status,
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
    entityType: "academic_activities",
    entityId: data.id,
    summary: `Created activity "${data.title}"`,
    ipAddress: getClientIp(request),
  });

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
  const id = typeof body?.id === "string" ? body.id : "";
  if (!body || !id) {
    return NextResponse.json(
      { error: "Activity ID and payload are required." },
      { status: 400 }
    );
  }

  const title = sanitizeText(body.title, 180);
  const category = sanitizeText(body.category, 80);
  const description = sanitizeText(body.description, 2000);
  if (!title || !category || !description) {
    return NextResponse.json(
      { error: "Title, category, and description are required." },
      { status: 400 }
    );
  }

  const status =
    body.status === "draft" || body.status === "archived"
      ? body.status
      : "published";

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("academic_activities")
    .update({
      title,
      category,
      description,
      cover_image_url: sanitizeUrl(body.cover_image_url) || null,
      cover_image_alt: sanitizeText(body.cover_image_alt, 300) || title,
      cover_imagekit_file_id:
        sanitizeText(body.cover_imagekit_file_id, 120) || null,
      gallery_images: Array.isArray(body.gallery_images)
        ? body.gallery_images
        : [],
      icon_name: sanitizeText(body.icon_name, 40) || "users",
      activity_date:
        typeof body.activity_date === "string" && body.activity_date
          ? body.activity_date
          : null,
      location: sanitizeText(body.location, 160) || null,
      is_featured: Boolean(body.is_featured),
      status,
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
    entityType: "academic_activities",
    entityId: id,
    summary: `Updated activity "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Activity ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("academic_activities")
    .select("title")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("academic_activities")
    .delete()
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "academic_activities",
    entityId: id,
    summary: `Deleted activity "${existing?.title ?? id}"`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true });
}
