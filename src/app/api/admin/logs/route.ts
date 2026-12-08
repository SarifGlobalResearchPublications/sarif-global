import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = request.nextUrl.searchParams;
  const entityType = sp.get("entity") || "all";
  const search = sanitizeText(sp.get("search"), 100);
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = 20;

  const supabase = createSupabaseAdminClient();
  let query = supabase
    .from("activity_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (auth.admin.role_name !== "super_admin") {
    query = query.eq("admin_id", auth.admin.id);
  }
  if (entityType !== "all") {
    query = query.eq("entity_type", entityType);
  }
  if (search) {
    query = query.or(
      `summary.ilike.%${search}%,admin_email.ilike.%${search}%,action_type.ilike.%${search}%`
    );
  }

  const fromIdx = (page - 1) * pageSize;
  const { data, count, error } = await query.range(
    fromIdx,
    fromIdx + pageSize - 1
  );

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
