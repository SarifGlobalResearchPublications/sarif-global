import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { escapeCsvCell, getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const VALID_STATUSES = [
  "new",
  "read",
  "contacted",
  "in_progress",
  "resolved",
] as const;

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "lead_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = request.nextUrl.searchParams;
  const search = sanitizeText(sp.get("search"), 100);
  const status = sp.get("status") || "all";
  const from = sp.get("from") || "";
  const to = sp.get("to") || "";
  const format = sp.get("format") || "json";
  const leadId = sp.get("id") || "";
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    50,
    Math.max(5, Number.parseInt(sp.get("pageSize") || "12", 10) || 12)
  );

  const supabase = createSupabaseAdminClient();

  if (leadId) {
    const enqRes = await supabase
      .from("contact_enquiries")
      .select("*")
      .eq("id", leadId)
      .single();

    if (enqRes.error) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ item: enqRes.data });
  }

  let query = supabase
    .from("contact_enquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status !== "all" && VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    query = query.eq("status", status);
  }
  if (from) {
    query = query.gte("created_at", `${from}T00:00:00.000Z`);
  }
  if (to) {
    query = query.lte("created_at", `${to}T23:59:59.999Z`);
  }
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,subject.ilike.%${search}%`
    );
  }

  if (format === "csv") {
    const { data, error } = await query.limit(2000);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Subject",
      "Service Interested",
      "Status",
      "Message",
      "Submitted At",
    ];
    const rows = (data ?? []).map((row) =>
      [
        row.id,
        row.name,
        row.email,
        row.phone,
        row.subject,
        row.service_interested,
        row.status,
        row.message,
        row.created_at,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="sarif-contact-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const fromIdx = (page - 1) * pageSize;
  const toIdx = fromIdx + pageSize - 1;
  const { data, count, error } = await query.range(fromIdx, toIdx);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    items: data ?? [],
    total: count ?? 0,
    page,
    pageSize,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "lead_manager"]);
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
      { error: "Enquiry ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing, error: fetchError } = await supabase
    .from("contact_enquiries")
    .select("status, name")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const nextStatus =
    typeof body.status === "string" &&
    VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
      ? body.status
      : existing.status;

  if (nextStatus !== existing.status) {
    const { error: updateErr } = await supabase
      .from("contact_enquiries")
      .update({ status: nextStatus })
      .eq("id", id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update_lead",
    entityType: "contact_enquiries",
    entityId: id,
    summary: `Updated enquiry from "${existing.name}" (${existing.status} -> ${nextStatus})`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true, status: nextStatus });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "lead_manager"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Enquiry ID is required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("contact_enquiries")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "delete",
    entityType: "contact_enquiries",
    entityId: id,
    summary: `Deleted contact enquiry ${id}`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ success: true });
}
