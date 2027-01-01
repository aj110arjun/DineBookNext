import AdminReviewModerationPage from "@/features/admin/AdminReviewModerationPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Review moderation");

export default function Page() {
  return <AdminReviewModerationPage />;
}
