import ManagerProfilePage from "@/features/manager/ManagerProfilePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Manager profile");

export default function Page() {
  return <ManagerProfilePage />;
}
