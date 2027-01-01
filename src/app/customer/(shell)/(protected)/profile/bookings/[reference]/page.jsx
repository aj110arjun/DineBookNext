import CustomerBookingDetailPage from "@/features/bookings/CustomerBookingDetailPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Booking");

export default function Page() {
  return <CustomerBookingDetailPage />;
}
