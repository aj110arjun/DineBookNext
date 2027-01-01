/** Restaurant manager portal: ManagerProtectedRoute and the manager frame. */
import { ManagerPortalLayout } from "@/components/routing/RouteLayouts.jsx";

export const metadata = {
  title: { default: "Manager", template: "%s · DineBook Manager" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return <ManagerPortalLayout>{children}</ManagerPortalLayout>;
}
