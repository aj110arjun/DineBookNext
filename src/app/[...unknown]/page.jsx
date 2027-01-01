import { redirect } from "next/navigation";

/**
 * Unknown URLs go to customer sign-in, exactly like the React Router
 * `<Route path="*">` fallback did.
 */
export default function UnknownRoute() {
  redirect("/customer/login");
}
