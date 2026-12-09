import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText, sanitizeUrl } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ROLES = ["super_admin", "content_manager"] as const;

type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; error: string };

function parseCertificate(body: Record<string, unknown>): ParseResult {
  const title = sanitizeText(body.title, 160);
  const imageUrl = sanitizeUrl(body.image_url);

  if (title.length < 2) {
    return { ok: false, error: "A certificate title is required." };
  }
  // Uploaded images are https URLs; site-bundled images live under /images/.
  const isHostedImage = /^https?:\/\//i.test(imageUrl);
  const isLocalImage = /^\/images\/[\w./-]+$/.test(imageUrl) && !imageUrl.includes("..");
  if (!imageUrl || (!isHostedImage && !isLocalImage)) {
    return { ok: false, error: "Please upload the certificate image." };
  }

  return {
    ok: true,
    values: {
      title,
      description: sanitizeText(body.description, 600) || null,
      issued_label: sanitizeText(body.issued_label, 60) || null,
      image_url: imageUrl,
      image_alt: sanitizeText(body.image_alt, 300) || title,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
      is_active: body.is_active !== false,
      display_order: Math.max(
        1,
        Math.min(9999, Math.trunc(Number(body.display_order)) || 1)
      ),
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
    .from("certificates")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load certificates." },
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

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = parseCertificate(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("certificates")
    .insert({
      ...parsed.values,
      created_by: auth.admin.id,
      updated_by: auth.admin.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save certificate." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "create",
    entityType: "certificates",
    entityId: data.id,
    summary: `Added certificate "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ item: data }, { status: 201 });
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
  const id = typeof body?.id === "string" ? body.id : "";
  if (!body || !id) {
    return NextResponse.json(
      { error: "Certificate ID and payload are required." },
      { status: 400 }
    );
  }

  const parsed = parseCertificate(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("certificates")
    .update({ ...parsed.values, updated_by: auth.admin.id })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update certificate." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "certificates",
    entityId: id,
    summary: `Updated certificate "${data.title}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Certificate ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("certificates")
    .select("title")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("certificates").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Failed to delete certificate." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "certificates",
    entityId: id,
    summary: `Removed certificate "${existing?.title ?? id}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ success: true });
}
