import { ImpactManagerClient } from "@/components/admin/ImpactManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminImpactPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <ImpactManagerClient />;
}
