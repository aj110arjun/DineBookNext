/** Platform admin portal: AdminProtectedRoute and the admin frame. */
import { AdminPortalLayout } from "@/components/routing/RouteLayouts.jsx";

export const metadata = {
  title: { default: "Admin", template: "%s · DineBook Admin" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return <AdminPortalLayout>{children}</AdminPortalLayout>;
}
