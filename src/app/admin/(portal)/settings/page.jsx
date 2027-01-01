import AdminSettingsPage from "@/features/admin/AdminSettingsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Settings");

export default function Page() {
  return <AdminSettingsPage />;
}
