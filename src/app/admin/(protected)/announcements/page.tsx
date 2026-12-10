import { AnnouncementsManagerClient } from "@/components/admin/AnnouncementsManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <AnnouncementsManagerClient />;
}
