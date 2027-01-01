/** ManagerMenuPage for /manager/menu and /manager/menu/:foodId: one screen that keeps its state. */
import ManagerMenuPage from "@/features/manager/ManagerMenuPage.jsx";

export default function Layout({ children }) {
  return (
    <>
      <ManagerMenuPage />
      {children}
    </>
  );
}
