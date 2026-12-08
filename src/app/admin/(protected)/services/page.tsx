import { ServicesManagerClient } from "@/components/admin/ServicesManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <ServicesManagerClient />;
}
