import CustomerLandingPage from "@/features/customer/CustomerLandingPage.jsx";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/app/siteMetadata.js";

export const metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/customer" },
};

export default function Page() {
  return <CustomerLandingPage />;
}
