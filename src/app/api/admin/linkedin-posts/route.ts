import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { parseLinkedInPost } from "@/lib/linkedin";
import { getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ROLES = ["super_admin", "content_manager"] as const;

type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; error: string };

function parsePost(body: Record<string, unknown>): ParseResult {
  const title = sanitizeText(body.title, 160);
  const category = sanitizeText(body.category, 40) || "Community";
  const parsed = parseLinkedInPost(body.source ?? body.embed_url);

  if (title.length < 2) {
    return { ok: false, error: "A post title is required." };
  }
  if (!parsed) {
    return {
      ok: false,
      error:
        "Could not find a LinkedIn post in that link. Paste the post link or the embed code from LinkedIn.",
    };
  }

  return {
    ok: true,
    values: {
      title,
      category,
      embed_url: parsed.embedUrl,
      display_order: Math.max(
        1,
        Math.min(9999, Math.trunc(Number(body.display_order)) || 1)
      ),
      is_active: body.is_active !== false,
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
    .from("linkedin_posts")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load LinkedIn posts." },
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

  const parsed = parsePost(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("linkedin_posts")
    .insert({
      ...parsed.values,
      created_by: auth.admin.id,
      updated_by: auth.admin.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save LinkedIn post." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "create",
    entityType: "linkedin_posts",
    entityId: data.id,
    summary: `Added LinkedIn post "${data.title}"`,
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
      { error: "Post ID and payload are required." },
      { status: 400 }
    );
  }

  const parsed = parsePost(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("linkedin_posts")
    .update({ ...parsed.values, updated_by: auth.admin.id })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update LinkedIn post." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "linkedin_posts",
    entityId: id,
    summary: `Updated LinkedIn post "${data.title}"`,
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
      { error: "Post ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("linkedin_posts")
    .select("title")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("linkedin_posts").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Failed to delete LinkedIn post." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "linkedin_posts",
    entityId: id,
    summary: `Removed LinkedIn post "${existing?.title ?? id}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ success: true });
}
