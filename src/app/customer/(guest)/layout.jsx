/** Customer sign-in and registration: signed-in customers are sent home. */
import GuestOnlyRoute from "@/components/auth/GuestOnlyRoute.jsx";

export default function Layout({ children }) {
  return <GuestOnlyRoute>{children}</GuestOnlyRoute>;
}
