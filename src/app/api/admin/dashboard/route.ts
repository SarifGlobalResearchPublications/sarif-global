import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rangeDaysParam = request.nextUrl.searchParams.get("days");
  const rangeDays = rangeDaysParam ? Number.parseInt(rangeDaysParam, 10) : 90;
  const fromDate =
    Number.isFinite(rangeDays) && rangeDays > 0
      ? new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

  const supabase = createSupabaseAdminClient();

  let appsQuery = supabase
    .from("community_applications")
    .select("id, full_name, email, membership_category, status, created_at");
  let enqQuery = supabase
    .from("contact_enquiries")
    .select("id, name, email, subject, status, created_at");

  if (fromDate) {
    appsQuery = appsQuery.gte("created_at", fromDate);
    enqQuery = enqQuery.gte("created_at", fromDate);
  }

  const [
    appsRes,
    enqRes,
    servicesRes,
    teamRes,
    activitiesRes,
    logsRes,
  ] = await Promise.all([
    appsQuery.order("created_at", { ascending: false }),
    enqQuery.order("created_at", { ascending: false }),
    supabase.from("services").select("id", { count: "exact", head: true }),
    supabase.from("team_members").select("id", { count: "exact", head: true }),
    supabase
      .from("academic_activities")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("activity_logs")
      .select("id, admin_email, action_type, entity_type, summary, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const applications = appsRes.data ?? [];
  const enquiries = enqRes.data ?? [];

  const newLeads =
    applications.filter((a) => a.status === "new").length +
    enquiries.filter((e) => e.status === "new").length;
  const pendingLeads =
    applications.filter((a) => a.status === "under_review").length +
    enquiries.filter((e) => e.status === "read" || e.status === "in_progress")
      .length;
  const contactedLeads =
    applications.filter((a) => a.status === "contacted").length +
    enquiries.filter((e) => e.status === "contacted").length;
  const convertedLeads =
    applications.filter(
      (a) => a.status === "converted" || a.status === "approved"
    ).length + enquiries.filter((e) => e.status === "resolved").length;

  // Build monthly statistics for the last 6 months
  const monthsMap = new Map<
    string,
    { month: string; enquiries: number; applications: number }
  >();
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    });
    monthsMap.set(key, { month: label, enquiries: 0, applications: 0 });
  }

  for (const app of applications) {
    const key = app.created_at.slice(0, 7);
    const bucket = monthsMap.get(key);
    if (bucket) bucket.applications += 1;
  }
  for (const enq of enquiries) {
    const key = enq.created_at.slice(0, 7);
    const bucket = monthsMap.get(key);
    if (bucket) bucket.enquiries += 1;
  }

  return NextResponse.json({
    stats: {
      totalEnquiries: enquiries.length,
      totalApplications: applications.length,
      newLeads,
      pendingLeads,
      contactedLeads,
      convertedLeads,
      totalServices: servicesRes.count ?? 0,
      totalTeamMembers: teamRes.count ?? 0,
      totalActivities: activitiesRes.count ?? 0,
    },
    monthlyStats: Array.from(monthsMap.values()),
    recentEnquiries: enquiries.slice(0, 5),
    recentApplications: applications.slice(0, 5),
    recentLogs: logsRes.data ?? [],
  });
}
