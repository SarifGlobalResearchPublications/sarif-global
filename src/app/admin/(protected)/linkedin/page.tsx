import { LinkedInManagerClient } from "@/components/admin/LinkedInManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLinkedInPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <LinkedInManagerClient />;
}
