import { ActivitiesManagerClient } from "@/components/admin/ActivitiesManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <ActivitiesManagerClient />;
}
