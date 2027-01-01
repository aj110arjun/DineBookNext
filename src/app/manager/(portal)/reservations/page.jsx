import ManagerReservationsPage from "@/features/manager/ManagerReservationsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Reservations");

export default function Page() {
  return <ManagerReservationsPage />;
}
