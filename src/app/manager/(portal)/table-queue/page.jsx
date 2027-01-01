import ManagerTableQueuePage from "@/features/manager/ManagerTableQueuePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Seating & queue");

export default function Page() {
  return <ManagerTableQueuePage />;
}
