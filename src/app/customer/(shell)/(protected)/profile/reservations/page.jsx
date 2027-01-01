import CustomerReservationsPage from "@/features/customer/CustomerReservationsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("My reservations");

export default function Page() {
  return <CustomerReservationsPage />;
}
