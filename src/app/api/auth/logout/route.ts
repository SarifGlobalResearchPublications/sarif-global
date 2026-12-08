import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { getAdminSession } from "@/lib/auth";
import { getClientIp } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  const ip = getClientIp(request);

  if (admin) {
    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      actionType: "logout",
      entityType: "auth",
      entityId: admin.id,
      summary: `${admin.full_name} signed out`,
      ipAddress: ip,
    });
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  return NextResponse.json({ success: true });
}
