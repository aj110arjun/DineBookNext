/** Signed-in customer pages share one session check, as with React Router. */
import ProtectedRoute from "@/components/auth/ProtectedRoute.jsx";

export default function Layout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
