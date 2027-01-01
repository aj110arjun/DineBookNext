import ManagerOperatingHoursPage from "@/features/manager/ManagerOperatingHoursPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Opening hours");

export default function Page() {
  return <ManagerOperatingHoursPage />;
}
