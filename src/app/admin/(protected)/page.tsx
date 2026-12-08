import { DashboardClient } from "@/components/admin/DashboardClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage();
  return <DashboardClient roleName={admin.role_name} />;
}
