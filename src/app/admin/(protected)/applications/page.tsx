import { ApplicationsManagerClient } from "@/components/admin/ApplicationsManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage() {
  await requireAdminPage(["super_admin", "lead_manager"]);
  return <ApplicationsManagerClient />;
}
