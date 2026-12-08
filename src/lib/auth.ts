import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminProfile, AdminRoleName } from "@/types/cms";

/**
 * Returns the authenticated and active admin profile, or null if unauthenticated/inactive.
 */
export async function getAdminSession(): Promise<AdminProfile | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("*")
      .eq("id", user.id)
      .eq("is_active", true)
      .single();

    if (profileError || !profile) {
      return null;
    }

    return profile as AdminProfile;
  } catch {
    return null;
  }
}

/**
 * Server Component guard: redirects to /admin/login if unauthenticated,
 * or to /admin if the admin lacks the required role.
 */
export async function requireAdminPage(
  allowedRoles?: readonly AdminRoleName[]
): Promise<AdminProfile> {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  if (allowedRoles && !allowedRoles.includes(admin.role_name)) {
    redirect("/admin?error=unauthorized");
  }

  return admin;
}

/**
 * API Route guard: returns { admin } or { error, status }.
 */
export async function requireAdminApi(
  allowedRoles?: readonly AdminRoleName[]
): Promise<
  | { admin: AdminProfile; error: null; status?: never }
  | { admin: null; error: string; status: 401 | 403 }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return { admin: null, error: "Authentication required.", status: 401 };
  }

  if (allowedRoles && !allowedRoles.includes(admin.role_name)) {
    return {
      admin: null,
      error: "Insufficient permissions for this action.",
      status: 403,
    };
  }

  return { admin, error: null };
}
