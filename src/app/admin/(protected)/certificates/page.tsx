import { CertificatesManagerClient } from "@/components/admin/CertificatesManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <CertificatesManagerClient />;
}
