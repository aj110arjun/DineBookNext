import ChefDashboardPage from "@/features/chef/ChefDashboardPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Dashboard");

export default function Page() {
  return <ChefDashboardPage />;
}
