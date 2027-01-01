import ManagerPendingPage from "@/features/manager/ManagerPendingPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Registration pending");

export default function Page() {
  return <ManagerPendingPage />;
}
