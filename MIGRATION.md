# DineBook frontend: React (Vite) → Next.js migration report

**Date:** 8 December 2026 · **Result:** complete. All four portals and all 81 routes are migrated, the production build succeeds, 352/352 tests pass and ESLint reports 0 errors.

The original Vite app in `../DineBook/` was not modified. This folder (`DineBook_Next_js/`) holds the migrated app, so the two can be compared side by side.

## 1. Original architecture

* **Stack.** React 18 SPA built with Vite 8, plain JS/JSX, React Router 6 (`BrowserRouter`, one route table in `src/App.jsx`), Redux Toolkit (+ RTK Query for notifications), TanStack Query v5, axios, Tailwind 3 plus about 60 hand-written stylesheets, lucide-react, Leaflet, qrcode/jsqr.
* **Entry.** `index.html` (Google Fonts links) → `src/main.jsx`. It applied the saved theme, imported the global CSS, and mounted `AppProviders` (Redux → Query → Router → AccountPreferences) → `AppExperience` + `AppErrorBoundary` → `App` + `ConfirmDialogHost`.
* **Portals.** Customer (`CustomerShell` layout route, with `ProtectedRoute` wrapping each signed-in page), Manager / Chef / Admin (layout routes `*ProtectedRoute` → `PortalShell(Frame)`), plus guest-only sign-in guards.
* **Auth.** An HTTP-only `SameSite=Lax` cookie set by the FastAPI backend. Every request uses `withCredentials`, and the frontend never handles tokens. There are no access/refresh tokens in the frontend: the backend owns the session. Staff sign-in pages hand the verified account to the portal guard through `location.state`.
* **Integrations.** Google OAuth (a popup to the API origin plus a `postMessage` result), Razorpay Checkout (script loaded on demand), and Cloudinary images and uploads through the backend. Realtime uses **SSE** (`/api/events/stream`), not WebSockets.
* **Deployment.** Vercel with `vercel.json` rewriting every path to `index.html`. The API origin came from `VITE_API_URL`.

## 2. New folder structure

```text
DineBook_Next_js/
├── next.config.mjs        redirects (former <Navigate> routes), dev-only /api rewrite
├── jsconfig.json          @/* → src/*
├── eslint.config.mjs      eslint-config-next (core-web-vitals) + project rules
├── postcss.config.mjs, tailwind.config.js, .env.example
├── public/                favicon.svg, icons.svg
├── src/
│   ├── app/               App Router
│   │   ├── layout.jsx     <html>, next/font, theme script, metadata, providers
│   │   ├── globalStyles.js  all CSS in the Vite cascade order
│   │   ├── fonts.js, siteMetadata.js, robots.js, sitemap.js
│   │   ├── not-found.jsx, error.jsx, global-error.jsx, [...unknown]/page.jsx
│   │   ├── customer/  (shell)/[(protected)], (guest)/, verify-email, recovery, change-password
│   │   ├── admin/     login, recovery, (portal)/…
│   │   ├── manager/   login, register, pending, recovery, (portal)/…
│   │   ├── chef/      login, recovery, (guarded)/change-password, (guarded)/(shell)/…
│   │   ├── providers/ AppProviders, QueryProvider
│   │   └── queryClient.js
│   ├── navigation/        Link/useNavigate/useLocation/… built on next/link + next/navigation
│   ├── components/routing/RouteLayouts.jsx   guard + shell compositions
│   ├── features/ components/ hooks/ lib/ state/ services/ data/   (existing code, reused)
│   └── assets/css, assets/fonts
├── tests/                 previews, fixtures, support/ (test router, route table), vite.config.mjs (tests only)
└── docs/                  updated ARCHITECTURE, AUTH_FLOW, DEVELOPMENT, CODING_STANDARDS
```

## 3. Migrated routes

Every path from `App.jsx` exists with the same URL, screen and guard: 73 pages and 8 redirects, checked automatically against the old route table. `npm run test:auth` (`routeGuards.test.js`) now reads `src/app` and fails if a page leaves its portal's guard.

| URL | Portal | Screen | Guard | App Router file (`src/app/…`) |
| --- | --- | --- | --- | --- |
| `*` | — | redirect → `/customer/login` | public | `[...unknown]/page.jsx` |
| `/` | — | redirect → `/customer` | — | `next.config.mjs` |
| `/admin` | admin | redirect → `/admin/dashboard` | — | `next.config.mjs` |
| `/admin/bookings` | admin | `AdminBookingLookupPage` | `AdminProtectedRoute` | `admin/(portal)/bookings/page.jsx` |
| `/admin/campaigns` | admin | `AdminCampaignsPage` | `AdminProtectedRoute` | `admin/(portal)/campaigns/page.jsx` |
| `/admin/dashboard` | admin | `AdminDashboardPage` | `AdminProtectedRoute` | `admin/(portal)/dashboard/page.jsx` |
| `/admin/login` | admin | `AdminLoginPage` | `AdminGuestOnlyRoute` | `admin/login/page.jsx` |
| `/admin/offers` | admin | `AdminOffersPage` | `AdminProtectedRoute` | `admin/(portal)/offers/page.jsx` |
| `/admin/orders` | admin | redirect → `/admin/dashboard` | — | `next.config.mjs` |
| `/admin/profile` | admin | `AdminProfilePage` | `AdminProtectedRoute` | `admin/(portal)/profile/page.jsx` |
| `/admin/recovery` | admin | `CustomerRecoveryPage` | public | `admin/recovery/page.jsx` |
| `/admin/requests` | admin | `AdminRequestsPage` | `AdminProtectedRoute` | `admin/(portal)/requests/page.jsx` |
| `/admin/requests/:requestId` | admin | `AdminManagerRequestDetailsPage` | `AdminProtectedRoute` | `admin/(portal)/requests/[requestId]/page.jsx` |
| `/admin/restaurants` | admin | `AdminRestaurantsPage` | `AdminProtectedRoute` | `admin/(portal)/restaurants/page.jsx` |
| `/admin/restaurants/:restaurantId` | admin | `AdminRestaurantDetailsPage` | `AdminProtectedRoute` | `admin/(portal)/restaurants/[restaurantId]/page.jsx` |
| `/admin/revenue` | admin | `AdminRevenuePage` | `AdminProtectedRoute` | `admin/(portal)/revenue/page.jsx` |
| `/admin/reviews` | admin | `AdminReviewModerationPage` | `AdminProtectedRoute` | `admin/(portal)/reviews/page.jsx` |
| `/admin/settings` | admin | `AdminSettingsPage` | `AdminProtectedRoute` | `admin/(portal)/settings/page.jsx` |
| `/admin/transactions` | admin | `AdminTransactionsPage` | `AdminProtectedRoute` | `admin/(portal)/transactions/page.jsx` |
| `/admin/transactions/:restaurantId/:transactionId` | admin | `AdminTransactionDetailsPage` | `AdminProtectedRoute` | `admin/(portal)/transactions/[restaurantId]/[transactionId]/page.jsx` |
| `/chef` | chef | redirect → `/chef/dashboard` | — | `next.config.mjs` |
| `/chef/change-password` | chef | `ChefChangePasswordPage` | `ChefProtectedRoute` | `chef/(guarded)/change-password/page.jsx` |
| `/chef/dashboard` | chef | `ChefDashboardPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/dashboard/page.jsx` |
| `/chef/login` | chef | `ChefLoginPage` | `ChefGuestOnlyRoute` | `chef/login/page.jsx` |
| `/chef/menu` | chef | `ChefMenuPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/menu/page.jsx` |
| `/chef/menu/:foodId` | chef | `ChefMenuPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/menu/[foodId]/page.jsx` |
| `/chef/orders` | chef | `OrdersPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/orders/page.jsx` |
| `/chef/profile` | chef | `ChefProfilePage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/profile/page.jsx` |
| `/chef/recovery` | chef | `CustomerRecoveryPage` | public | `chef/recovery/page.jsx` |
| `/chef/revenue` | chef | `ChefRevenuePage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/revenue/page.jsx` |
| `/chef/service-hours` | chef | `ChefServiceHoursPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/service-hours/page.jsx` |
| `/chef/settings` | chef | `ChefSettingsPage` | `ChefProtectedRoute` | `chef/(guarded)/(shell)/settings/page.jsx` |
| `/customer` | customer | `CustomerLandingPage` | public | `customer/(shell)/page.jsx` |
| `/customer/change-password` | customer | `CustomerChangePasswordPage` | public | `customer/change-password/page.jsx` |
| `/customer/login` | customer | `CustomerLoginPage` | `GuestOnlyRoute` | `customer/(guest)/login/page.jsx` |
| `/customer/profile` | customer | `CustomerProfilePage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/page.jsx` |
| `/customer/profile/bookings` | customer | `CustomerBookingsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/bookings/page.jsx` |
| `/customer/profile/bookings/:reference` | customer | `CustomerBookingDetailPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/bookings/[reference]/page.jsx` |
| `/customer/profile/orders` | customer | `OrdersPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/orders/page.jsx` |
| `/customer/profile/reservations` | customer | `CustomerReservationsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/reservations/page.jsx` |
| `/customer/profile/reservations/:reservationId` | customer | `CustomerReservationDetailsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/reservations/[reservationId]/page.jsx` |
| `/customer/profile/reviews` | customer | redirect → `/customer/profile` | — | `next.config.mjs` |
| `/customer/profile/table-queue` | customer | `CustomerTableQueuePage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/table-queue/page.jsx` |
| `/customer/profile/transactions` | customer | `CustomerTransactionsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/transactions/page.jsx` |
| `/customer/profile/transactions/:transactionType/:transactionId` | customer | `CustomerTransactionDetailsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/transactions/[transactionType]/[transactionId]/page.jsx` |
| `/customer/profile/wallet` | customer | `CustomerWalletPage` | `ProtectedRoute` | `customer/(shell)/(protected)/profile/wallet/page.jsx` |
| `/customer/recovery` | customer | `CustomerRecoveryPage` | public | `customer/recovery/page.jsx` |
| `/customer/register` | customer | `CustomerRegisterPage` | `GuestOnlyRoute` | `customer/(guest)/register/page.jsx` |
| `/customer/restaurants` | customer | `CustomerRestaurantListingPage` | public | `customer/(shell)/restaurants/page.jsx` |
| `/customer/restaurants/:restaurantId/:section?` | customer | `CustomerRestaurantDetailsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/restaurants/[restaurantId]/(details)/[[...section]]/page.jsx` |
| `/customer/restaurants/:restaurantId/booking` | customer | `CustomerReservationPage` | `ProtectedRoute` | `customer/(shell)/(protected)/restaurants/[restaurantId]/booking/page.jsx` |
| `/customer/saved-restaurants` | customer | `CustomerSavedRestaurantsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/saved-restaurants/page.jsx` |
| `/customer/settings` | customer | `CustomerSettingsPage` | `ProtectedRoute` | `customer/(shell)/(protected)/settings/page.jsx` |
| `/customer/verify-email` | customer | `CustomerEmailVerificationPage` | public | `customer/verify-email/page.jsx` |
| `/manager` | manager | redirect → `/manager/dashboard` | — | `next.config.mjs` |
| `/manager/bookings` | manager | `ManagerBookingLookupPage` | `ManagerProtectedRoute` | `manager/(portal)/bookings/page.jsx` |
| `/manager/campaigns` | manager | `ManagerCampaignsPage` | `ManagerProtectedRoute` | `manager/(portal)/campaigns/page.jsx` |
| `/manager/coupons` | manager | `ManagerCouponsPage` | `ManagerProtectedRoute` | `manager/(portal)/coupons/page.jsx` |
| `/manager/dashboard` | manager | `ManagerDashboardPage` | `ManagerProtectedRoute` | `manager/(portal)/dashboard/page.jsx` |
| `/manager/floors` | manager | redirect → `/manager/tables` | — | `next.config.mjs` |
| `/manager/login` | manager | `ManagerLoginPage` | `ManagerGuestOnlyRoute` | `manager/login/page.jsx` |
| `/manager/menu` | manager | `ManagerMenuPage` | `ManagerProtectedRoute` | `manager/(portal)/menu/page.jsx` |
| `/manager/menu/:foodId` | manager | `ManagerMenuPage` | `ManagerProtectedRoute` | `manager/(portal)/menu/[foodId]/page.jsx` |
| `/manager/operating-hours` | manager | `ManagerOperatingHoursPage` | `ManagerProtectedRoute` | `manager/(portal)/operating-hours/page.jsx` |
| `/manager/orders` | manager | redirect → `/manager/reservations` | — | `next.config.mjs` |
| `/manager/orders/:orderId` | manager | `ManagerOrderDetailsPage` | `ManagerProtectedRoute` | `manager/(portal)/orders/[orderId]/page.jsx` |
| `/manager/payments` | manager | `ManagerPaymentsPage` | `ManagerProtectedRoute` | `manager/(portal)/payments/page.jsx` |
| `/manager/payments/:transactionId` | manager | `ManagerPaymentsPage` | `ManagerProtectedRoute` | `manager/(portal)/payments/[transactionId]/page.jsx` |
| `/manager/pending` | manager | `ManagerPendingPage` | public | `manager/pending/page.jsx` |
| `/manager/profile` | manager | `ManagerProfilePage` | `ManagerProtectedRoute` | `manager/(portal)/profile/page.jsx` |
| `/manager/recovery` | manager | `CustomerRecoveryPage` | public | `manager/recovery/page.jsx` |
| `/manager/register` | manager | `ManagerRegisterPage` | public | `manager/register/page.jsx` |
| `/manager/reservations` | manager | `ManagerReservationsPage` | `ManagerProtectedRoute` | `manager/(portal)/reservations/page.jsx` |
| `/manager/restaurant-location` | manager | `ManagerRestaurantLocationPage` | `ManagerProtectedRoute` | `manager/(portal)/restaurant-location/page.jsx` |
| `/manager/revenue` | manager | `ManagerRevenuePage` | `ManagerProtectedRoute` | `manager/(portal)/revenue/page.jsx` |
| `/manager/reviews` | manager | `ManagerReviewsPage` | `ManagerProtectedRoute` | `manager/(portal)/reviews/page.jsx` |
| `/manager/settings` | manager | `ManagerSettingsPage` | `ManagerProtectedRoute` | `manager/(portal)/settings/page.jsx` |
| `/manager/spot-order` | manager | `ManagerSpotOrderPage` | `ManagerProtectedRoute` | `manager/(portal)/spot-order/page.jsx` |
| `/manager/staff` | manager | `ManagerStaffPage` | `ManagerProtectedRoute` | `manager/(portal)/staff/page.jsx` |
| `/manager/table-queue` | manager | `ManagerTableQueuePage` | `ManagerProtectedRoute` | `manager/(portal)/table-queue/page.jsx` |
| `/manager/tables` | manager | `ManagerFloorsPage` | `ManagerProtectedRoute` | `manager/(portal)/tables/page.jsx` |

Route groups (`(shell)`, `(protected)`, `(guest)`, `(portal)`, `(guarded)`, `(details)`) do not change URLs. Some URL pairs rendered **one** React Router element, so the screen kept its loaded state: `/manager/menu` ↔ `/manager/menu/:foodId`, `/chef/menu` ↔ `/chef/menu/:foodId`, `/manager/payments` ↔ `/manager/payments/:transactionId`, and the restaurant details `:section?`. For these, the screen lives in the segment's `layout.jsx` so the same behavior is kept.

## 4. Dependencies

| Change | Package | Notes |
| --- | --- | --- |
| Added | `next` 16.5.1 | Latest stable; App Router, Turbopack builds. |
| Added (dev) | `eslint-config-next` 16.5.1 | Next.js, React, hooks, a11y and import rules (flat config). |
| Upgraded | `react`, `react-dom` 18.3 → 19.3.1 | Required by Next.js 16. |
| Removed | `react-router-dom` | Replaced by `src/navigation` (on `next/link` / `next/navigation`). |
| Removed (dev) | `eslint-plugin-react-refresh` | Vite HMR-only rule. |
| Kept (dev) | `vite` | **Tests and previews only**: the 24 `*.render.test.js` suites SSR-bundle components with it (`tests/vite.config.mjs`). The app no longer builds with Vite. |
| Unchanged | `@reduxjs/toolkit`, `react-redux`, `@tanstack/react-query(-devtools)`, `axios`, `leaflet`, `lucide-react`, `qrcode`, `jsqr`, Tailwind 3, PostCSS, autoprefixer, Prettier, ESLint 9 | |
| Removed files | `index.html`, `src/main.jsx`, `src/App.jsx`, `vite.config.js`, `vercel.json` (SPA rewrite), `eslint.config.js`, `tests/ui-experience-preview.*` | Superseded by `src/app`, `next.config.mjs`, `eslint.config.mjs`. The full-app preview needed `App.jsx`; use `npm run dev` instead. |
| Fonts | Google Fonts `<link>` → `next/font/local` | Same DM Sans / Playfair Display variable `wght` files and Google's latin and latin-ext unicode ranges (OFL, `src/assets/fonts`). They are self-hosted and preloaded, with no third-party font request. |

## 5. Major architectural changes

1. **Server Components for routing, Client Components for screens.** Each `page.jsx`/`layout.jsx` is a Server Component that exports metadata and renders one existing screen. `"use client"` was added only to the 68 screen and guard modules that `src/app` imports, plus the providers, navigation and route-layout modules.
2. **Navigation layer (`src/navigation`).** It keeps the React-Router-shaped API the screens use, implemented with `next/link` and the App Router's `useRouter`/`usePathname`/`useParams`/`useSearchParams`. `location.state` is preserved: it is recorded on navigation and stored in the Next.js history entry, so it survives back/forward. 87 modules had their `react-router-dom` import repointed to `src/navigation`; their logic is unchanged.
3. **Guards in layouts.** Guards and shells are composed in `RouteLayouts.jsx` and mounted by App Router layouts, so a portal session is checked once on entry and the shell persists across navigation, as with React Router layout routes. `OutletSlot` passes layout `children` to the guards' existing `<Outlet>`.
4. **Rendering.** 60 pages are prerendered as static HTML; the 12 routes with dynamic segments and the unknown-URL catch-all render on demand. The server never renders personal data: the cookie belongs to the API origin, so the server renders the guard's "Checking…" screen. Browser-only reads during render were made hydration-safe: `useBrowserValue`, server snapshots for `useSyncExternalStore`, an offline flag read in an effect, and Leaflet imported inside its effect, because Leaflet touches `window` on import.
5. **No shared server state.** The Redux store (`makeStore`) and the `QueryClient` are created per request on the server. The browser keeps the shared instances that logout clears.
6. **CSS.** All stylesheets are imported once, in the exact cascade order of the Vite bundle (`src/app/globalStyles.js`). Component-level CSS imports were removed (79 lines). Font stacks reference the `next/font` variables first, then the original family names.
7. **Redirects** (`/`, `/admin`, `/manager`, `/chef`, `/admin/orders`, `/manager/orders`, `/manager/floors`, `/customer/profile/reviews`) are now HTTP redirects in `next.config.mjs`. Unknown URLs still go to `/customer/login`.
8. **SEO and metadata.** Per-page titles (for example `Restaurants · DineBook` and `Reservations · DineBook Manager`), description, canonical, Open Graph and Twitter tags on public pages, `noindex` on account and portal pages, `robots.txt` and `sitemap.xml`. The landing page keeps the original title.
9. **Loading, error and not-found UI.** `loading.jsx` inside each portal shell uses the existing `LoadingState`. `error.jsx` and `global-error.jsx` reuse the existing recovery screen. `not-found.jsx` reuses `NotFoundPage`. The app error boundary rethrows Next.js control-flow signals.
10. **React 19.** Two render-test assertions now match attributes case-insensitively, because React 19 serializes `readOnly` instead of `readonly`.

## 6. Environment variables

| Variable | Where | Value / default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Vercel (Production + Preview) | `https://api.dinebook.arjun-aj.in` (replaces `VITE_API_URL`). Empty locally → `/api` dev rewrite. |
| `DEV_API_PROXY_TARGET` | local only | `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_SITE_URL` | optional | `https://dinebook.arjun-aj.in` (canonical URLs, sitemap) |
| `NEXT_PUBLIC_GEOCODING_BASE_URL`, `NEXT_PUBLIC_POSTAL_API_BASE_URL`, `NEXT_PUBLIC_MAP_TILE_URL`, `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION` | optional | Same defaults as the former `VITE_*` names. |

No secrets are exposed. Google OAuth, Razorpay and Cloudinary credentials stay in the backend. The production build inlines only the API origin, and it contains no rewrites or proxies.

## 7. Authentication and API validation

The FastAPI backend cannot be reached from the build sandbox, so both builds ran in headless Chrome with **identical mocked API responses**: fixtures from `tests/fixtures`, plus session and 401 responses. Each scenario ran against the Vite build and the Next build, and the results were compared.

| Check | Vite | Next.js |
| --- | --- | --- |
| Signed-out visit to `/customer/profile/wallet` → `/customer/login` → sign in → returns to the wallet (navigation state `from`) | ✔ | ✔ identical, no full reload |
| Signed-in customer types `/admin/restaurants` → `/admin/login` (cannot cross portals) | ✔ | ✔ |
| Signed-in admin opens `/admin/login` → `/admin/dashboard` with one `/me` call (verified-account hand-off via state) | 1 call | 1 call |
| Manager portal navigation (dashboard → settings → coupons): no extra session checks, shell kept, client-side | 0 extra | 0 extra |
| All 81 URLs incl. redirects, unknown URLs, `:section?` overflow → same final URL | ✔ | ✔ (85/85 scenarios) |
| Restaurant search query ↔ URL sync (`?search=`) | ✔ | ✔ (Next makes fewer duplicate list requests: 2 vs 4) |
| Google sign-in popup URL (production env) | — | `https://api.dinebook.arjun-aj.in/api/auth/customer/google/login` (unchanged) |
| API calls in the production build | — | sent to `https://api.dinebook.arjun-aj.in/api/...` with credentials; no same-origin `/api` |
| Dev `/api` rewrite → `DEV_API_PROXY_TARGET` | Vite proxy | `next dev` rewrite (verified it forwards) |
| Leaflet map (registration step 2) initialises and applies a pre-set location | ✔ | ✔ |
| Console errors, hydration warnings (production and `next dev` with StrictMode) | — | none |

Unit and contract tests for the API client, session-guard rules, reservations, floors, campaigns, payments (ledger/invoice), realtime (SSE) and AI assistants all pass unchanged (`npm test`).

## 8. Build and quality results

* `npm run check` (lint → format:check → test → build): **passes**.
* `next build` (Turbopack): compiled successfully. 73 pages: 60 prerendered as static HTML (○) and 13 rendered on demand (ƒ, the dynamic-segment routes and the unknown-URL catch-all), plus `robots.txt`, `sitemap.xml` and `/_not-found`.
* Tests: **352/352 pass**, the same count as the Vite baseline.
* ESLint: **0 errors**, 207 warnings (Vite baseline: 0 errors, 132 warnings). The increase comes from the React Compiler rules bundled with `eslint-config-next` 16 (`react-hooks/refs`, `set-state-in-effect`, …), configured as warnings so the migration does not rewrite unrelated logic.
* Prettier: clean.
* CSS: the production stylesheets of both builds have the **same rule sequence**. Differences are limited to media-query syntax (`max-width` vs `width<=`), de-duplication of identical overridden rules, Leaflet images served as files instead of data URIs, and the font variables.
* Visual: full-page screenshots of every route (desktop, plus mobile for key pages), Vite build vs Next build, with the same data and fonts. All are within 0–1.3% pixel difference. The only differences found were the timing of the existing focus-on-navigation ring and live clock text.

## 9. Unresolved issues and notes

1. **Not yet tested against the real backend.** The production API was not reachable from the migration environment. Before switching the domain, deploy a Vercel preview with `NEXT_PUBLIC_API_BASE_URL` set and smoke-test sign-in for all four portals, Google sign-in, one Razorpay test payment and a realtime update.
2. **Vercel project settings must change.** The project is set up for Vite (SPA rewrite, `dist` output). Switch the framework preset to **Next.js**, clear any Output Directory or Build Command overrides, rename `VITE_API_URL` → `NEXT_PUBLIC_API_BASE_URL`, and redeploy.
3. **Landing page body is still client-rendered.** `CustomerLandingPage` deliberately shows its loading skeleton until the session check finishes, so crawlers get the metadata but not the hero text. Rendering the hero during that check would change the existing loading UX, so it was left as is. It's a candidate follow-up.
4. **Navigation state after a hard reload.** State is restored from the history entry after hydration. Screens that read it only once as an initial value (the booking page's pre-selected date, guests and time) use their defaults after a manual reload. Normal in-app navigation and back/forward are unaffected.
5. **No server-side portal guard.** The session cookie is scoped to `api.dinebook.arjun-aj.in`, so Next.js cannot read it. Portal separation stays as before: client guards (verified above) plus backend authorization. If the backend sets the cookie on `.arjun-aj.in`, a `proxy.js` (Next 16's middleware) check could be added later.
6. **`next/image` is not used.** Images are dynamic Cloudinary and user URLs sized by existing CSS (`object-fit`, aspect boxes). Converting them would change the rendering, so they stay `<img>` (rule disabled with a comment).
7. **Lint warnings:** see section 8. They are known debt, and none are errors.
8. **Tests and env:** don't export `NEXT_PUBLIC_API_BASE_URL` in the shell when running `npm test`. Two API-client tests assert relative `/api` paths. Vercel builds are unaffected.
9. **Historical docs.** Change records in `docs/` (for example `global-ui-ux.md` and `customer-settings.md`) still describe Vite-era file names, and a note at the top of each says so. The living docs (README, ARCHITECTURE, AUTH_FLOW, DEVELOPMENT, CODING_STANDARDS, CLAUDE.md) are updated.
10. `AGENTS.md` is generated by `next dev` (Next.js agent notes) and can be committed.

## 10. Run locally and deploy to Vercel

```bash
cd DineBook_Next_js
npm ci
cp .env.example .env.local        # optional; keep NEXT_PUBLIC_API_BASE_URL empty to use the local backend
npm run dev                       # http://localhost:5173, /api → http://127.0.0.1:8000

npm run check                     # lint + format check + tests + production build
npm run build && npm start        # production server on http://localhost:5173

# Vercel (after switching the project preset to Next.js, see §9.2)
npm i -g vercel
vercel link                                                       # select the existing DineBook project
vercel env add NEXT_PUBLIC_API_BASE_URL production                # https://api.dinebook.arjun-aj.in
vercel env add NEXT_PUBLIC_API_BASE_URL preview                   # same value (or a staging API)
vercel deploy                                                     # preview URL for the smoke test
vercel deploy --prod                                              # production (dinebook.arjun-aj.in)
```

The custom domain `dinebook.arjun-aj.in` and the backend domain `api.dinebook.arjun-aj.in` are unchanged. A preview deployment URL must be allowed by the backend's CORS settings (`FRONTEND_URL`/`FRONTEND_PUBLIC_URL`) for credentialed requests to work there.
