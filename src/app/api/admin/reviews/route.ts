import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_ROLES = ["super_admin", "content_manager"] as const;
const VALID_STATUSES = ["pending", "approved", "rejected"] as const;
type ReviewStatusValue = (typeof VALID_STATUSES)[number];

function isStatus(value: unknown): value is ReviewStatusValue {
  return (
    typeof value === "string" &&
    VALID_STATUSES.includes(value as ReviewStatusValue)
  );
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(ALLOWED_ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = request.nextUrl.searchParams;
  const status = sp.get("status") || "all";
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    50,
    Math.max(5, Number.parseInt(sp.get("pageSize") || "12", 10) || 12)
  );

  const supabase = createSupabaseAdminClient();
  let query = supabase
    .from("scholar_reviews")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (isStatus(status)) {
    query = query.eq("status", status);
  }

  const fromIdx = (page - 1) * pageSize;
  const { data, count, error } = await query.range(
    fromIdx,
    fromIdx + pageSize - 1
  );

  if (error) {
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }

  const countFor = (s: ReviewStatusValue) =>
    supabase
      .from("scholar_reviews")
      .select("id", { count: "exact", head: true })
      .eq("status", s);
  const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
    countFor("pending"),
    countFor("approved"),
    countFor("rejected"),
  ]);
  const counts = {
    pending: pendingRes.count ?? 0,
    approved: approvedRes.count ?? 0,
    rejected: rejectedRes.count ?? 0,
  };

  return NextResponse.json({
    items: data ?? [],
    total: count ?? 0,
    counts: { ...counts, all: counts.pending + counts.approved + counts.rejected },
    page,
    pageSize,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(ALLOWED_ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!body || !id || !isStatus(body.status)) {
    return NextResponse.json(
      { error: "Review ID and a valid status are required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing, error: fetchError } = await supabase
    .from("scholar_reviews")
    .select("name, status")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  const update: Record<string, unknown> = { status: body.status };
  // Admins may lightly edit the text (typos, tone) before approving.
  if (typeof body.quote === "string") {
    const quote = sanitizeText(body.quote, 1200);
    if (quote.length < 20) {
      return NextResponse.json(
        { error: "Review text must be at least 20 characters." },
        { status: 400 }
      );
    }
    update.quote = quote;
  }

  const { error: updateError } = await supabase
    .from("scholar_reviews")
    .update(update)
    .eq("id", id);

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to update review." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "scholar_reviews",
    entityId: id,
    summary: `Review by "${existing.name}": ${existing.status} -> ${body.status}`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true, status: body.status });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(ALLOWED_ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Review ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("scholar_reviews").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Failed to delete review." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "scholar_reviews",
    entityId: id,
    summary: `Deleted scholar review ${id}`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true });
}
