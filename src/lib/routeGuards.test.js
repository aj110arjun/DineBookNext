// Static check of the App Router tree in src/app: every portal page is
// rendered behind the guard for its portal (via its layouts or its own
// wrappers), and sign-in pages behind the matching guest-only guard.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadAppRoutes } from "../../tests/support/appRoutes.js";

const routes = await loadAppRoutes();
const redirects = new Set(
  routes.filter((route) => route.redirect).map(({ path }) => path),
);

// Pages reachable without a session by design.
const PUBLIC = new Set([
  "/",
  "*",
  "/customer",
  "/customer/restaurants",
  "/customer/verify-email",
  "/customer/recovery",
  "/customer/change-password",
  "/admin/recovery",
  "/manager/recovery",
  "/chef/recovery",
  "/manager/register",
  "/manager/pending",
]);
const GUEST_ONLY = {
  "/customer/login": "GuestOnlyRoute",
  "/customer/register": "GuestOnlyRoute",
  "/admin/login": "AdminGuestOnlyRoute",
  "/manager/login": "ManagerGuestOnlyRoute",
  "/chef/login": "ChefGuestOnlyRoute",
};
const PORTAL_GUARD = {
  customer: "ProtectedRoute",
  admin: "AdminProtectedRoute",
  manager: "ManagerProtectedRoute",
  chef: "ChefProtectedRoute",
};

test("src/app declares the expected portal routes", () => {
  assert.ok(routes.length > 50, `parsed only ${routes.length} routes`);
  for (const path of [
    "/manager/dashboard",
    "/manager/tables",
    "/manager/reservations",
    "/chef/dashboard",
    "/admin/dashboard",
    "/customer/restaurants/:restaurantId/booking",
  ]) {
    assert.ok(
      routes.some((route) => route.path === path),
      `missing route ${path}`,
    );
  }
});

test("sign-in pages use their portal's guest-only guard", () => {
  for (const [path, guard] of Object.entries(GUEST_ONLY)) {
    const route = routes.find((entry) => entry.path === path);
    assert.ok(route, `missing ${path}`);
    assert.ok(
      route.guards.includes(guard),
      `${path} is not wrapped in ${guard}`,
    );
  }
});

test("every other portal page is behind its portal's guard", () => {
  const unguarded = [];
  for (const { path, guards } of routes) {
    if (PUBLIC.has(path) || GUEST_ONLY[path] || redirects.has(path)) continue;
    const portal = path.split("/")[1];
    const guard = PORTAL_GUARD[portal];
    assert.ok(guard, `route ${path} belongs to no known portal`);
    if (!guards.includes(guard)) unguarded.push(`${path} (needs ${guard})`);
    // A page must never sit behind another portal's guard.
    for (const [other, otherGuard] of Object.entries(PORTAL_GUARD)) {
      if (other !== portal)
        assert.ok(
          !guards.includes(otherGuard),
          `${path} is behind ${otherGuard}`,
        );
    }
  }
  assert.deepEqual(unguarded, []);
});
