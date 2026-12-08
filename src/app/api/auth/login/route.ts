import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  sanitizeEmail,
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      email?: unknown;
      password?: unknown;
    } | null;

    const email = sanitizeEmail(body?.email);
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !isValidEmail(email) || password.length < 6) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError || !authData.user) {
      await logAdminActivity({
        adminEmail: email,
        actionType: "login_failed",
        entityType: "auth",
        summary: `Failed login attempt for ${email}`,
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const adminSupabase = createSupabaseAdminClient();
    const { data: profile, error: profileError } = await adminSupabase
      .from("admin_profiles")
      .select("*")
      .eq("id", authData.user.id)
      .eq("is_active", true)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Your account does not have active administrator access." },
        { status: 403 }
      );
    }

    await adminSupabase
      .from("admin_profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", profile.id);

    await logAdminActivity({
      adminId: profile.id,
      adminEmail: profile.email,
      actionType: "login",
      entityType: "auth",
      entityId: profile.id,
      summary: `${profile.full_name} (${profile.role_name}) signed in`,
      ipAddress: ip,
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        role_name: profile.role_name,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Authentication service unavailable." },
      { status: 500 }
    );
  }
}
