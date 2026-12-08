import { LogsManagerClient } from "@/components/admin/LogsManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  await requireAdminPage();
  return <LogsManagerClient />;
}
