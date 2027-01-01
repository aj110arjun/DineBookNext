import AdminTransactionDetailsPage from "@/features/admin/AdminTransactionDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Transaction details");

export default function Page() {
  return <AdminTransactionDetailsPage />;
}
