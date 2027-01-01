import CustomerSettingsPage from "@/features/customer/CustomerSettingsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Settings");

export default function Page() {
  return <CustomerSettingsPage />;
}
