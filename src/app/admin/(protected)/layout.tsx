import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireAdminPage();

  let newLeadsCount = 0;
  if (admin.role_name === "super_admin" || admin.role_name === "lead_manager") {
    const supabase = createSupabaseAdminClient();
    const [appsRes, enqRes] = await Promise.all([
      supabase
        .from("community_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("contact_enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
    ]);
    newLeadsCount = (appsRes.count ?? 0) + (enqRes.count ?? 0);
  }

  return (
    <AdminShell admin={admin} newLeadsCount={newLeadsCount}>
      {children}
    </AdminShell>
  );
}
