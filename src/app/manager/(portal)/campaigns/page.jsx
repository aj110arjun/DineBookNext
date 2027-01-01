import ManagerCampaignsPage from "@/features/manager/ManagerCampaignsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Campaigns");

export default function Page() {
  return <ManagerCampaignsPage />;
}
