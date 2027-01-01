import AdminOffersPage from "@/features/admin/AdminOffersPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Offers");

export default function Page() {
  return <AdminOffersPage />;
}
