import CustomerEmailVerificationPage from "@/features/customer/CustomerEmailVerificationPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Verify your email");

export default function Page() {
  return <CustomerEmailVerificationPage />;
}
