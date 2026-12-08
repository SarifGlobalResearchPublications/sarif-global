import { UsersManagerClient } from "@/components/admin/UsersManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireAdminPage(["super_admin"]);
  return <UsersManagerClient currentAdminId={admin.id} />;
}
