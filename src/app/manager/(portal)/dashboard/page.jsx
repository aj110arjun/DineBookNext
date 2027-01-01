import ManagerDashboardPage from "@/features/manager/ManagerDashboardPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Dashboard");

export default function Page() {
  return <ManagerDashboardPage />;
}
