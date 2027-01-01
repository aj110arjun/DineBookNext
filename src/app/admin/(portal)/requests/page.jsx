import AdminRequestsPage from "@/features/admin/AdminRequestsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Requests");

export default function Page() {
  return <AdminRequestsPage />;
}
