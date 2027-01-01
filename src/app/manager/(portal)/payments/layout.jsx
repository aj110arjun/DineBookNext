/** ManagerPaymentsPage for /manager/payments and /manager/payments/:transactionId: one screen that keeps its state. */
import ManagerPaymentsPage from "@/features/manager/ManagerPaymentsPage.jsx";

export default function Layout({ children }) {
  return (
    <>
      <ManagerPaymentsPage />
      {children}
    </>
  );
}
