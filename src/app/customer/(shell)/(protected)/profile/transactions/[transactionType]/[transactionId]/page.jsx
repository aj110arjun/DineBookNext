import CustomerTransactionDetailsPage from "@/features/customer/CustomerTransactionDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Transaction details");

export default function Page() {
  return <CustomerTransactionDetailsPage />;
}
