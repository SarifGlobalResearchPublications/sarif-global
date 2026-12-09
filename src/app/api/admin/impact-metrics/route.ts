import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ROLES = ["super_admin", "content_manager"] as const;

type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; error: string };

function parseMetric(body: Record<string, unknown>): ParseResult {
  const label = sanitizeText(body.label, 120);
  const value = Math.trunc(Number(body.value));

  if (label.length < 2) {
    return { ok: false, error: "A label is required." };
  }
  if (!Number.isFinite(value) || value < 0 || value > 100_000_000) {
    return { ok: false, error: "Value must be a whole number of 0 or more." };
  }

  return {
    ok: true,
    values: {
      value,
      suffix: sanitizeText(body.suffix, 8),
      label,
      detail: sanitizeText(body.detail, 300),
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
    .from("impact_metrics")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load statistics." },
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

  const parsed = parseMetric(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("impact_metrics")
    .insert({
      ...parsed.values,
      created_by: auth.admin.id,
      updated_by: auth.admin.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save statistic." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "create",
    entityType: "impact_metrics",
    entityId: data.id,
    summary: `Added impact statistic "${data.label}"`,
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
      { error: "Statistic ID and payload are required." },
      { status: 400 }
    );
  }

  const parsed = parseMetric(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("impact_metrics")
    .update({ ...parsed.values, updated_by: auth.admin.id })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update statistic." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "impact_metrics",
    entityId: id,
    summary: `Updated impact statistic "${data.label}"`,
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
      { error: "Statistic ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("impact_metrics")
    .select("label")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("impact_metrics").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Failed to delete statistic." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "impact_metrics",
    entityId: id,
    summary: `Removed impact statistic "${existing?.label ?? id}"`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ success: true });
}
