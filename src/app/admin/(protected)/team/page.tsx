import { TeamManagerClient } from "@/components/admin/TeamManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <TeamManagerClient />;
}
