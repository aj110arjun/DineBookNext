import ChefProfilePage from "@/features/chef/ChefProfilePage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Chef profile");

export default function Page() {
  return <ChefProfilePage />;
}
