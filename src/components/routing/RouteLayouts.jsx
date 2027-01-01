"use client";

/**
 * Client-side route layouts used by the App Router layouts in src/app.
 *
 * They compose the existing portal guards and shells exactly as the React
 * Router layout routes in the former App.jsx did: the guard renders
 * `<Outlet>`, which receives the Next.js layout's `children` via `OutletSlot`.
 * Layouts persist across navigations inside their segment, so a session is
 * checked when a portal is entered and the shell is not re-mounted per page.
 */

import { OutletSlot } from "../../navigation/index.jsx";
import AdminProtectedRoute from "../auth/AdminProtectedRoute.jsx";
import ChefProtectedRoute from "../auth/ChefProtectedRoute.jsx";
import ManagerProtectedRoute from "../auth/ManagerProtectedRoute.jsx";
import { AdminFrame } from "../admin/AdminLayout.jsx";
import { ChefFrame } from "../chef/ChefLayout.jsx";
import { ManagerFrame } from "../manager/ManagerLayout.jsx";
import CustomerShell from "../ui/CustomerShell.jsx";
import PortalShell from "../ui/PortalShell.jsx";

/** Customer header + breadcrumb around every customer page except sign-in flows. */
export function CustomerShellLayout({ children }) {
  return (
    <OutletSlot content={children}>
      <CustomerShell />
    </OutletSlot>
  );
}

/** AdminProtectedRoute → PortalShell(AdminFrame) → page. */
export function AdminPortalLayout({ children }) {
  return (
    <OutletSlot
      content={
        <OutletSlot content={children}>
          <PortalShell Frame={AdminFrame} />
        </OutletSlot>
      }
    >
      <AdminProtectedRoute />
    </OutletSlot>
  );
}

/** ManagerProtectedRoute → PortalShell(ManagerFrame) → page. */
export function ManagerPortalLayout({ children }) {
  return (
    <OutletSlot
      content={
        <OutletSlot content={children}>
          <PortalShell Frame={ManagerFrame} />
        </OutletSlot>
      }
    >
      <ManagerProtectedRoute />
    </OutletSlot>
  );
}

/** ChefProtectedRoute around the chef portal and the forced password change. */
export function ChefGuardLayout({ children }) {
  return (
    <OutletSlot content={children}>
      <ChefProtectedRoute />
    </OutletSlot>
  );
}

/** PortalShell(ChefFrame) inside the chef guard. */
export function ChefShellLayout({ children }) {
  return (
    <OutletSlot content={children}>
      <PortalShell Frame={ChefFrame} />
    </OutletSlot>
  );
}
