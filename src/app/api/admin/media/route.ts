import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { deleteImageKitFile } from "@/lib/imagekit";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const VALID_FOLDERS = [
  "hero",
  "services",
  "team",
  "activities",
  "about",
  "general",
] as const;

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const folder = request.nextUrl.searchParams.get("folder") || "all";
  const search = sanitizeText(request.nextUrl.searchParams.get("search"), 100);

  const supabase = createSupabaseAdminClient();
  let query = supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (
    folder !== "all" &&
    VALID_FOLDERS.includes(folder as (typeof VALID_FOLDERS)[number])
  ) {
    query = query.eq("folder", folder);
  }

  if (search) {
    query = query.or(
      `file_name.ilike.%${search}%,alt_text.ilike.%${search}%`
    );
  }

  const { data, error } = await query.limit(200);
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

  const fileName = sanitizeText(body.file_name, 200);
  const url = sanitizeUrl(body.url);
  const fileId = sanitizeText(body.imagekit_file_id, 160);
  const folder = VALID_FOLDERS.includes(
    body.folder as (typeof VALID_FOLDERS)[number]
  )
    ? (body.folder as string)
    : "general";

  if (!fileName || !url || !fileId) {
    return NextResponse.json(
      { error: "file_name, url, and imagekit_file_id are required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("media_assets")
    .upsert(
      {
        file_name: fileName,
        url,
        imagekit_file_id: fileId,
        folder,
        alt_text: sanitizeText(body.alt_text, 300),
        width: Number(body.width) || null,
        height: Number(body.height) || null,
        file_size: Number(body.file_size) || null,
        mime_type: sanitizeText(body.mime_type, 80) || null,
        uploaded_by: auth.admin.id,
      },
      { onConflict: "imagekit_file_id" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "upload_media",
    entityType: "media_assets",
    entityId: data.id,
    summary: `Uploaded media "${data.file_name}" to ${folder}`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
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
    return NextResponse.json({ error: "Media ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("media_assets")
    .update({
      alt_text: sanitizeText(body.alt_text, 300),
      folder: VALID_FOLDERS.includes(
        body.folder as (typeof VALID_FOLDERS)[number]
      )
        ? body.folder
        : undefined,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Media ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: asset, error: findErr } = await supabase
    .from("media_assets")
    .select("*")
    .eq("id", id)
    .single();

  if (findErr || !asset) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

  // Prevent deletion if currently referenced by published content
  const [heroRef, servicesRef, teamRef, activitiesRef, settingsRef] =
    await Promise.all([
      supabase
        .from("hero_sections")
        .select("id")
        .or(`image_url.eq.${asset.url},imagekit_file_id.eq.${asset.imagekit_file_id}`)
        .limit(1),
      supabase
        .from("services")
        .select("id")
        .or(`image_url.eq.${asset.url},imagekit_file_id.eq.${asset.imagekit_file_id}`)
        .limit(1),
      supabase
        .from("team_members")
        .select("id")
        .or(`photo_url.eq.${asset.url},imagekit_file_id.eq.${asset.imagekit_file_id}`)
        .limit(1),
      supabase
        .from("academic_activities")
        .select("id")
        .or(`cover_image_url.eq.${asset.url},cover_imagekit_file_id.eq.${asset.imagekit_file_id}`)
        .limit(1),
      supabase
        .from("website_settings")
        .select("id")
        .or(`logo_url.eq.${asset.url},og_image_url.eq.${asset.url}`)
        .limit(1),
    ]);

  const inUse =
    (heroRef.data?.length ?? 0) > 0 ||
    (servicesRef.data?.length ?? 0) > 0 ||
    (teamRef.data?.length ?? 0) > 0 ||
    (activitiesRef.data?.length ?? 0) > 0 ||
    (settingsRef.data?.length ?? 0) > 0;

  if (inUse) {
    return NextResponse.json(
      {
        error:
          "Cannot delete this image because it is currently used by website content or settings. Replace it there first.",
      },
      { status: 409 }
    );
  }

  await deleteImageKitFile(asset.imagekit_file_id);

  const { error: delErr } = await supabase
    .from("media_assets")
    .delete()
    .eq("id", id);

  if (delErr) {
    return NextResponse.json({ error: delErr.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete_media",
    entityType: "media_assets",
    entityId: id,
    summary: `Deleted media "${asset.file_name}"`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true });
}
