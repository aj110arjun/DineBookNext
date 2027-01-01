import ManagerSettingsPage from "@/features/manager/ManagerSettingsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Settings");

export default function Page() {
  return <ManagerSettingsPage />;
}
