import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import {
  getClientIp,
  isValidEmail,
  sanitizeEmail,
  sanitizeText,
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const VALID_ROLES = ["super_admin", "content_manager", "lead_manager"] as const;

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const [usersRes, rolesRes] = await Promise.all([
    supabase
      .from("admin_profiles")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase.from("admin_roles").select("*").order("name", { ascending: true }),
  ]);

  if (usersRes.error) {
    return NextResponse.json({ error: usersRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    items: usersRes.data ?? [],
    roles: rolesRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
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

  const email = sanitizeEmail(body.email);
  const fullName = sanitizeText(body.full_name, 120);
  const password = typeof body.password === "string" ? body.password : "";
  const roleName = VALID_ROLES.includes(
    body.role_name as (typeof VALID_ROLES)[number]
  )
    ? (body.role_name as string)
    : "content_manager";

  if (!email || !isValidEmail(email) || !fullName || password.length < 8) {
    return NextResponse.json(
      {
        error:
          "Valid email, full name, and a password of at least 8 characters are required.",
      },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: roleRow } = await supabase
    .from("admin_roles")
    .select("id")
    .eq("name", roleName)
    .single();

  const { data: createdAuth, error: authError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

  if (authError || !createdAuth.user) {
    return NextResponse.json(
      { error: authError?.message || "Failed to create auth account." },
      { status: 400 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .insert({
      id: createdAuth.user.id,
      email,
      full_name: fullName,
      role_id: roleRow?.id ?? null,
      role_name: roleName,
      is_active: true,
    })
    .select("*")
    .single();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "create_admin",
    entityType: "admin_profiles",
    entityId: profile.id,
    summary: `Created admin user ${profile.email} (${roleName})`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ item: profile }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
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
      { error: "Admin user ID is required." },
      { status: 400 }
    );
  }

  if (id === auth.admin.id && (body.role_name || body.is_active === false)) {
    return NextResponse.json(
      { error: "You cannot modify your own role or deactivate your own account." },
      { status: 403 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const updates: Record<string, unknown> = {};

  if (typeof body.full_name === "string" && body.full_name.trim()) {
    updates.full_name = sanitizeText(body.full_name, 120);
  }
  if (
    typeof body.role_name === "string" &&
    VALID_ROLES.includes(body.role_name as (typeof VALID_ROLES)[number])
  ) {
    const { data: roleRow } = await supabase
      .from("admin_roles")
      .select("id")
      .eq("name", body.role_name)
      .single();
    updates.role_name = body.role_name;
    updates.role_id = roleRow?.id ?? null;
  }
  if (typeof body.is_active === "boolean") {
    updates.is_active = body.is_active;
  }

  const { data, error } = await supabase
    .from("admin_profiles")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update_admin_role",
    entityType: "admin_profiles",
    entityId: id,
    summary: `Updated admin ${data.email} (${data.role_name}, active=${data.is_active})`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ item: data });
}
