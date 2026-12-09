import { ReviewsManagerClient } from "@/components/admin/ReviewsManagerClient";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPage(["super_admin", "content_manager"]);
  return <ReviewsManagerClient />;
}
