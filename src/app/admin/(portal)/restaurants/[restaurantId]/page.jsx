import AdminRestaurantDetailsPage from "@/features/admin/AdminRestaurantDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Restaurant details");

export default function Page() {
  return <AdminRestaurantDetailsPage />;
}
