import AdminBookingLookupPage from "@/features/bookings/AdminBookingLookupPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Booking lookup");

export default function Page() {
  return <AdminBookingLookupPage />;
}
