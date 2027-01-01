import ChefChangePasswordPage from "@/features/chef/ChefChangePasswordPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Change password");

export default function Page() {
  return <ChefChangePasswordPage />;
}
