import ManagerSpotOrderPage from "@/features/manager/ManagerSpotOrderPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("New walk-in order");

export default function Page() {
  return <ManagerSpotOrderPage />;
}
