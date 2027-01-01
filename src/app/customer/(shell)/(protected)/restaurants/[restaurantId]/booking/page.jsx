import CustomerReservationPage from "@/features/customer/CustomerReservationPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Book a table");

export default function Page() {
  return <CustomerReservationPage />;
}
