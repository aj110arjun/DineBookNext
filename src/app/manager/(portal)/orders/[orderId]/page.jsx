import ManagerOrderDetailsPage from "@/features/manager/ManagerOrderDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Order details");

export default function Page() {
  return <ManagerOrderDetailsPage />;
}
