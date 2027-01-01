import AdminGuestOnlyRoute from "@/components/auth/AdminGuestOnlyRoute.jsx";
import AdminLoginPage from "@/features/admin/AdminLoginPage.jsx";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Administrator sign in");

export default function Page() {
  return (
    <AdminGuestOnlyRoute>
      <AdminLoginPage />
    </AdminGuestOnlyRoute>
  );
}
