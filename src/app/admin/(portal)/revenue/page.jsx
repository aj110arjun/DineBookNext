import { AdminRevenuePage } from "@/features/shared/RevenueWalletPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Revenue & commission");

export default function Page() {
  return <AdminRevenuePage />;
}
