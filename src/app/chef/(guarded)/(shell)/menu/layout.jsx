/** ChefMenuPage for /chef/menu and /chef/menu/:foodId: one screen that keeps its state. */
import ChefMenuPage from "@/features/chef/ChefMenuPage.jsx";

export default function Layout({ children }) {
  return (
    <>
      <ChefMenuPage />
      {children}
    </>
  );
}
