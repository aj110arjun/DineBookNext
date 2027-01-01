import ManagerStaffPage from "@/features/manager/ManagerStaffPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Kitchen team");

export default function Page() {
  return <ManagerStaffPage />;
}
