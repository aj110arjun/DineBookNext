/** Chef portal: ChefProtectedRoute (also guards the forced password change). */
import { ChefGuardLayout } from "@/components/routing/RouteLayouts.jsx";

export const metadata = {
  title: { default: "Chef", template: "%s · DineBook Chef" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return <ChefGuardLayout>{children}</ChefGuardLayout>;
}
