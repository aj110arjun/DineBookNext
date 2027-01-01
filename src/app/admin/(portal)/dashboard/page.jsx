import AdminDashboardPage from "@/features/admin/AdminDashboardPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Dashboard");

export default function Page() {
  return <AdminDashboardPage />;
}
