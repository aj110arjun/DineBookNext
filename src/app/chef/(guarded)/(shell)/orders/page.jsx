import OrdersPage from "@/features/shared/OrdersPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Kitchen orders");

export default function Page() {
  return <OrdersPage mode="chef" />;
}
