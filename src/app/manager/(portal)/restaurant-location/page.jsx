import ManagerRestaurantLocationPage from "@/features/manager/ManagerRestaurantLocationPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Restaurant location");

export default function Page() {
  return <ManagerRestaurantLocationPage />;
}
