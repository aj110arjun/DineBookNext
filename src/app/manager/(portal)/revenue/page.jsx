import { ManagerRevenuePage } from "@/features/shared/RevenueWalletPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Revenue & wallet");

export default function Page() {
  return <ManagerRevenuePage />;
}
