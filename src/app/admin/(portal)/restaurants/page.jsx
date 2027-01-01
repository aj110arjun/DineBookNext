import AdminRestaurantsPage from "@/features/admin/AdminRestaurantsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Restaurants");

export default function Page() {
  return <AdminRestaurantsPage />;
}
