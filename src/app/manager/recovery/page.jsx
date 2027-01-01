import CustomerRecoveryPage from "@/features/customer/CustomerRecoveryPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Reset password");

export default function Page() {
  return <CustomerRecoveryPage role="manager" />;
}
