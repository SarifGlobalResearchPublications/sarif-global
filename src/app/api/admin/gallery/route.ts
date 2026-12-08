import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { deleteImageKitFile } from "@/lib/imagekit";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const [catRes, imgRes] = await Promise.all([
    supabase
      .from("gallery_categories")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("gallery_images")
      .select("*")
      .order("created_at", { ascending: false })
      .order("display_order", { ascending: true }),
  ]);

  if (catRes.error || imgRes.error) {
    return NextResponse.json(
      { error: catRes.error?.message || imgRes.error?.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    categories: catRes.data ?? [],
    images: imgRes.data ?? [],
  });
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

  const supabase = createSupabaseAdminClient();

  if (body.kind === "category") {
    const name = sanitizeText(body.name, 100);
    const slug = toSlug(sanitizeText(body.slug, 100) || name);
    if (!name || !slug) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("gallery_categories")
      .insert({
        name,
        slug,
        description: sanitizeText(body.description, 300) || null,
        display_order: Number(body.display_order) || 1,
        is_active: body.is_active !== false,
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
      entityType: "gallery_categories",
      entityId: data.id,
      summary: `Created gallery category "${data.name}"`,
      ipAddress: getClientIp(request),
    });

    revalidatePath("/gallery");
    return NextResponse.json({ item: data }, { status: 201 });
  }

  const title = sanitizeText(body.title, 160);
  const imageUrl = sanitizeUrl(body.image_url);
  if (!title || !imageUrl) {
    return NextResponse.json(
      { error: "Image title and ImageKit URL are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("gallery_images")
    .insert({
      category_id:
        typeof body.category_id === "string" && body.category_id
          ? body.category_id
          : null,
      title,
      caption: sanitizeText(body.caption, 400) || null,
      image_url: imageUrl,
      image_alt: sanitizeText(body.image_alt, 300) || title,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 160) || null,
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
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
    entityType: "gallery_images",
    entityId: data.id,
    summary: `Added gallery image "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/gallery");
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
    return NextResponse.json({ error: "ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (body.kind === "category") {
    const name = sanitizeText(body.name, 100);
    const slug = toSlug(sanitizeText(body.slug, 100) || name);
    if (!name || !slug) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("gallery_categories")
      .update({
        name,
        slug,
        description: sanitizeText(body.description, 300) || null,
        display_order: Number(body.display_order) || 1,
        is_active: body.is_active !== false,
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
      entityType: "gallery_categories",
      entityId: id,
      summary: `Updated gallery category "${data.name}"`,
      ipAddress: getClientIp(request),
    });

    revalidatePath("/gallery");
    return NextResponse.json({ item: data });
  }

  const title = sanitizeText(body.title, 160);
  const imageUrl = sanitizeUrl(body.image_url);
  if (!title || !imageUrl) {
    return NextResponse.json(
      { error: "Image title and URL are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("gallery_images")
    .update({
      category_id:
        typeof body.category_id === "string" && body.category_id
          ? body.category_id
          : null,
      title,
      caption: sanitizeText(body.caption, 400) || null,
      image_url: imageUrl,
      image_alt: sanitizeText(body.image_alt, 300) || title,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 160) || null,
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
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
    entityType: "gallery_images",
    entityId: id,
    summary: `Updated gallery image "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/gallery");
  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  const kind = request.nextUrl.searchParams.get("kind") || "image";
  if (!id) {
    return NextResponse.json({ error: "ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const table = kind === "category" ? "gallery_categories" : "gallery_images";

  if (kind === "image") {
    const { data: existingImg } = await supabase
      .from("gallery_images")
      .select("imagekit_file_id")
      .eq("id", id)
      .single();

    if (existingImg?.imagekit_file_id) {
      await deleteImageKitFile(existingImg.imagekit_file_id).catch(() => {});
      await supabase
        .from("media_assets")
        .delete()
        .eq("imagekit_file_id", existingImg.imagekit_file_id);
    }
  }

  const { error } = await supabase.from(table).delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: table,
    entityId: id,
    summary: `Deleted ${kind} ${id}`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/gallery");
  return NextResponse.json({ success: true });
}
