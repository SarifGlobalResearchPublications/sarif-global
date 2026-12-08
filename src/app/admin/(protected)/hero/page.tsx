import { HeroManagerClient } from "@/components/admin/HeroManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <HeroManagerClient />;
}
