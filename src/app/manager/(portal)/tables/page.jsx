import ManagerFloorsPage from "@/features/manager/ManagerFloorsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Tables & floors");

export default function Page() {
  return <ManagerFloorsPage />;
}
