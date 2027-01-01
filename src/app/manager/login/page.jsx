import ManagerGuestOnlyRoute from "@/components/auth/ManagerGuestOnlyRoute.jsx";
import ManagerLoginPage from "@/features/manager/ManagerLoginPage.jsx";

export const metadata = { title: "Restaurant manager sign in" };

export default function Page() {
  return (
    <ManagerGuestOnlyRoute>
      <ManagerLoginPage />
    </ManagerGuestOnlyRoute>
  );
}
