import CustomerReservationDetailsPage from "@/features/customer/CustomerReservationDetailsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Reservation details");

export default function Page() {
  return <CustomerReservationDetailsPage />;
}
