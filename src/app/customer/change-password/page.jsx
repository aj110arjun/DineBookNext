import CustomerChangePasswordPage from "@/features/customer/CustomerChangePasswordPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Change password");

export default function Page() {
  return <CustomerChangePasswordPage />;
}
