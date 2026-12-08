import { MediaManagerClient } from "@/components/admin/MediaManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <MediaManagerClient />;
}
