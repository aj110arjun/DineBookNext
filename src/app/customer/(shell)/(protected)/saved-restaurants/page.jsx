import CustomerSavedRestaurantsPage from "@/features/customer/CustomerSavedRestaurantsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Saved restaurants");

export default function Page() {
  return <CustomerSavedRestaurantsPage />;
}
