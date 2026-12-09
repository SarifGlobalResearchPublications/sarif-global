import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ROLES = ["super_admin", "content_manager"] as const;

export async function GET() {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("linkedin_feed_settings")
    .select("is_visible")
    .eq("site_key", "default")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to load LinkedIn section setting." },
      { status: 500 }
    );
  }
  return NextResponse.json({ is_visible: data ? data.is_visible : true });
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
  if (!body || typeof body.is_visible !== "boolean") {
    return NextResponse.json(
      { error: "is_visible must be true or false." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("linkedin_feed_settings").upsert(
    {
      site_key: "default",
      is_visible: body.is_visible,
      updated_by: auth.admin.id,
    },
    { onConflict: "site_key" }
  );

  if (error) {
    return NextResponse.json(
      { error: "Failed to save LinkedIn section setting." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "linkedin_feed_settings",
    entityId: "default",
    summary: `${body.is_visible ? "Showed" : "Hid"} the LinkedIn section on the homepage`,
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ success: true, is_visible: body.is_visible });
}
