import ChefGuestOnlyRoute from "@/components/auth/ChefGuestOnlyRoute.jsx";
import ChefLoginPage from "@/features/chef/ChefLoginPage.jsx";

export const metadata = { title: "Chef sign in" };

export default function Page() {
  return (
    <ChefGuestOnlyRoute>
      <ChefLoginPage />
    </ChefGuestOnlyRoute>
  );
}
