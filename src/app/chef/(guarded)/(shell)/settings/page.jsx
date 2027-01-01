import ChefSettingsPage from "@/features/chef/ChefSettingsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Settings");

export default function Page() {
  return <ChefSettingsPage />;
}
