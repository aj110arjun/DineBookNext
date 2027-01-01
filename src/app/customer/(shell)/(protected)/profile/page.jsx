import CustomerProfilePage from "@/features/customer/CustomerProfilePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("My account");

export default function Page() {
  return <CustomerProfilePage />;
}
