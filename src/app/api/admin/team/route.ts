import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import {
  getClientIp,
  sanitizeEmail,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function computeInitials(name: string): string {
  const parts = name
    .replace(/\b(Mr|Ms|Mrs|Dr|Prof)\.?\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("team_members")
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

  const name = sanitizeText(body.name, 160);
  const designation = sanitizeText(body.designation, 160);
  const biography = sanitizeText(body.biography, 2000);
  const memberType =
    body.member_type === "founding" || body.member_type === "mentor"
      ? body.member_type
      : "executive";

  if (!name || !designation || !biography) {
    return NextResponse.json(
      { error: "Name, designation, and biography are required." },
      { status: 400 }
    );
  }

  const slug =
    sanitizeText(body.slug, 120) ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("team_members")
    .insert({
      slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
      name,
      designation,
      member_type: memberType,
      biography,
      initials: sanitizeText(body.initials, 4) || computeInitials(name),
      photo_url: sanitizeUrl(body.photo_url) || null,
      photo_alt: sanitizeText(body.photo_alt, 300) || `${name}, ${designation}`,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
      email: sanitizeEmail(body.email) || null,
      linkedin_url: sanitizeUrl(body.linkedin_url) || null,
      orcid_url: sanitizeUrl(body.orcid_url) || null,
      google_scholar_url: sanitizeUrl(body.google_scholar_url) || null,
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
    entityType: "team_members",
    entityId: data.id,
    summary: `Added team member "${data.name}" (${data.member_type})`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/about");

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
      { error: "Team member ID and payload are required." },
      { status: 400 }
    );
  }

  const name = sanitizeText(body.name, 160);
  const designation = sanitizeText(body.designation, 160);
  const biography = sanitizeText(body.biography, 2000);
  const memberType =
    body.member_type === "founding" || body.member_type === "mentor"
      ? body.member_type
      : "executive";

  if (!name || !designation || !biography) {
    return NextResponse.json(
      { error: "Name, designation, and biography are required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("team_members")
    .update({
      name,
      designation,
      member_type: memberType,
      biography,
      initials: sanitizeText(body.initials, 4) || computeInitials(name),
      photo_url: sanitizeUrl(body.photo_url) || null,
      photo_alt: sanitizeText(body.photo_alt, 300) || `${name}, ${designation}`,
      imagekit_file_id: sanitizeText(body.imagekit_file_id, 120) || null,
      email: sanitizeEmail(body.email) || null,
      linkedin_url: sanitizeUrl(body.linkedin_url) || null,
      orcid_url: sanitizeUrl(body.orcid_url) || null,
      google_scholar_url: sanitizeUrl(body.google_scholar_url) || null,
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
    entityType: "team_members",
    entityId: id,
    summary: `Updated team member "${data.name}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/about");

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
      { error: "Team member ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("team_members")
    .select("name")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "team_members",
    entityId: id,
    summary: `Removed team member "${existing?.name ?? id}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/about");

  return NextResponse.json({ success: true });
}
