import CustomerTransactionsPage from "@/features/customer/CustomerTransactionsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Transactions");

export default function Page() {
  return <CustomerTransactionsPage />;
}
