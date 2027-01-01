import ManagerCouponsPage from "@/features/manager/ManagerCouponsPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Coupons");

export default function Page() {
  return <ManagerCouponsPage />;
}
