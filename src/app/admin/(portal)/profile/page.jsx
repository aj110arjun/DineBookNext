import AdminProfilePage from "@/features/admin/AdminProfilePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Admin profile");

export default function Page() {
  return <AdminProfilePage />;
}
