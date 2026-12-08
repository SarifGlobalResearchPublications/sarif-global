import { EnquiriesManagerClient } from "@/components/admin/EnquiriesManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  await requireAdminPage(["super_admin", "lead_manager"]);
  return <EnquiriesManagerClient />;
}
