import { SettingsManagerClient } from "@/components/admin/SettingsManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage(["super_admin"]);
  return <SettingsManagerClient />;
}
