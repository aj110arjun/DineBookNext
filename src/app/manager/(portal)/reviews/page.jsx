import ManagerReviewsPage from "@/features/manager/ManagerReviewsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Reviews");

export default function Page() {
  return <ManagerReviewsPage />;
}
