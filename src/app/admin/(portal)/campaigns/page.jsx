import AdminCampaignsPage from "@/features/admin/AdminCampaignsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Campaigns");

export default function Page() {
  return <AdminCampaignsPage />;
}
