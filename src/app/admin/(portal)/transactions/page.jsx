import AdminTransactionsPage from "@/features/admin/AdminTransactionsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Transactions");

export default function Page() {
  return <AdminTransactionsPage />;
}
