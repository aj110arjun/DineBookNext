import ManagerBookingLookupPage from "@/features/bookings/ManagerBookingLookupPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Booking lookup");

export default function Page() {
  return <ManagerBookingLookupPage />;
}
