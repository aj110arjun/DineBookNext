import AdminManagerRequestDetailsPage from "@/features/admin/AdminManagerRequestDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Manager request");

export default function Page() {
  return <AdminManagerRequestDetailsPage />;
}
