import CustomerTableQueuePage from "@/features/customer/CustomerTableQueuePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Table Queue");

export default function Page() {
  return <CustomerTableQueuePage />;
}
