import CustomerBookingsPage from "@/features/bookings/CustomerBookingsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Bookings & Visits");

export default function Page() {
  return <CustomerBookingsPage />;
}
