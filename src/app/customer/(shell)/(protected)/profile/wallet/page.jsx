import CustomerWalletPage from "@/features/customer/CustomerWalletPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Wallet");

export default function Page() {
  return <CustomerWalletPage />;
}
