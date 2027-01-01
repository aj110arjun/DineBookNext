import ChefServiceHoursPage from "@/features/chef/ChefServiceHoursPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Service hours");

export default function Page() {
  return <ChefServiceHoursPage />;
}
