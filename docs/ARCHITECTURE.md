# Frontend architecture

DineBook's frontend is one Next.js 16 application (App Router, React 19)
serving four portals — customer, manager, chef and platform admin — against the
FastAPI backend in `../DineBookBackend`. It is plain JavaScript/JSX.

## Rendering model

* `src/app/**/page.jsx` and `layout.jsx` are **Server Components**. They export
  `metadata` (titles, descriptions, robots) and render one Client Component.
* Screens in `src/features` and the guards/shells in `src/components` are
  **Client Components**: they use the session cookie, browser APIs, Redux,
  TanStack Query and realtime events. `"use client"` is only on the modules that
  `src/app` imports directly; everything they import is client code.
* Pages without dynamic segments are **prerendered** at build time (static
  HTML served from the CDN). Routes with dynamic segments (`[restaurantId]`,
  `[foodId]`, …) are rendered on demand. Personal data is never rendered on the
  server: the session cookie belongs to the API origin, so the server renders
  the guard's "Checking…" state and the browser fetches the account.
* The server render and the first browser render always agree (no hydration
  mismatches): browser-only values are read with `useSyncExternalStore` and a
  server snapshot (`src/hooks/useBrowserValue.js`, `src/navigation`).

## Boot sequence

```text
src/app/layout.jsx            <html>: fonts (next/font), theme script, global CSS, metadata
└─ AppProviders               Redux <Provider> → QueryProvider → NextNavigationProvider → AccountPreferencesProvider
   ├─ AppExperience           skip link, offline notice, scroll and focus on navigation
   └─ AppErrorBoundary        recovery screen for render errors
      ├─ ApplyAccountPreferences
      ├─ route layouts/pages  (src/app/...)
      └─ ConfirmDialogHost    renders confirmDialog() requests
```

## Route tree

```text
src/app/
├── layout.jsx, globalStyles.js, fonts.js, siteMetadata.js
├── not-found.jsx, error.jsx, global-error.jsx, robots.js, sitemap.js
├── [...unknown]/page.jsx                 unknown URLs → /customer/login
├── customer/
│   ├── (shell)/layout.jsx                CustomerShell (header + breadcrumb)
│   │   ├── page.jsx                      /customer (landing)
│   │   ├── restaurants/page.jsx          /customer/restaurants
│   │   └── (protected)/layout.jsx        <ProtectedRoute>
│   │       ├── profile/…, settings, saved-restaurants
│   │       └── restaurants/[restaurantId]/
│   │           ├── booking/page.jsx
│   │           └── (details)/layout.jsx + [[...section]]/page.jsx
│   ├── (guest)/layout.jsx                <GuestOnlyRoute>: login, register
│   └── verify-email, recovery, change-password
├── admin/  login, recovery, (portal)/layout.jsx → AdminPortalLayout
├── manager/ login, register, pending, recovery, (portal)/layout.jsx → ManagerPortalLayout
└── chef/   login, recovery, (guarded)/layout.jsx → ChefGuardLayout
                             └─ change-password, (shell)/layout.jsx → ChefShellLayout
```

Route groups `(…)` do not appear in URLs. Former React Router `<Navigate>`
routes (`/`, `/admin`, `/manager`, `/chef`, `/admin/orders`,
`/manager/orders`, `/manager/floors`, `/customer/profile/reviews`) are
redirects in `next.config.mjs`.

**Screens that keep state across URL changes.** React Router rendered one
element for `/manager/menu` and `/manager/menu/:foodId` (likewise chef menu,
manager payments and the restaurant details sections), so opening a dish kept
the loaded list. These screens are rendered by the segment's `layout.jsx`,
which persists while only the child segment changes; the child `page.jsx`
files return `null` and carry the metadata.

## Navigation (`src/navigation`)

Pages keep a small React-Router-shaped API, implemented on `next/link` and
`next/navigation`:

| Export | Behaviour |
| --- | --- |
| `Link` | `next/link` with `to`, `replace` and `state`; scrolling is left to `AppExperience` as before. |
| `useNavigate()` | `navigate(to, { replace, state })` via the App Router; `navigate(-1)` uses history. |
| `useLocation()` | `{ pathname, search, hash, state, key }`. |
| `useParams()` | `useParams()` from Next.js, decoded; optional catch-alls joined to a string. |
| `useSearchParams()` | `[URLSearchParams, setSearchParams]`. |
| `Navigate`, `Outlet`, `useOutletContext`, `OutletSlot` | Redirect component and layout outlets for the guards and shells. |
| `matchPath` | React Router's pattern matcher (breadcrumbs, `routeMetadata.js`). |
| `MemoryRouter`, `StaticRouter` | Static context for Node render tests and visual previews. |

**Navigation state** (`location.state`, e.g. the return path after sign-in or
the verified account handed from a staff sign-in page to its portal guard) is
recorded when a navigation starts and attached to the new history entry once
Next.js commits it (`locationStore.js`), so it survives back/forward and
reloads like React Router's history state. The query string is read in a
dedicated Suspense boundary, so `useSearchParams()` never forces prerendered
pages into client-side rendering.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/app/` | App Router routes, layouts, metadata, loading/error/not-found boundaries, global styles and fonts. Also `queryClient.js` and `providers/`. |
| `src/navigation/` | Navigation API above, Next.js bridge and location store. |
| `src/components/routing/RouteLayouts.jsx` | Client compositions of guards and shells used by the portal layouts. |
| `src/features/<portal>/` | Screens for `admin`, `chef`, `customer`, `manager` and `shared` (`OrdersPage`, `RevenueWalletPage`). |
| `src/features/<portal>/api/` | Request functions for TanStack Query hooks. |
| `src/components/auth/` | Route guards, `SessionCheckScreen`, sign-in layouts and form fields. |
| `src/components/{manager,chef,admin}/` | Portal frames (`*Frame`, sidebars) and portal widgets. |
| `src/components/ui/` | `CustomerShell`, `PortalShell`, `LoadingState`, skeletons, `PageTransition`. |
| `src/hooks/` | Data hooks (`useManagerDashboard`, `useChefDashboard`, `useAdminDashboard`, AI assistants), `useBrowserValue`. |
| `src/lib/` | Pure, tested logic: the API client, request builders, pricing, dates, validation, realtime. |
| `src/state/` | Redux Toolkit store (`makeStore`): `pages`, `customerSession`, `notificationToasts`, RTK Query `notificationsApi`. |
| `src/services/queryKeys.js` | The single factory for TanStack Query keys. |
| `src/data/` | Curated landing-page content and the dev-only demo customer. |
| `src/assets/css/`, `src/assets/fonts/` | Stylesheets and the self-hosted DM Sans / Playfair Display files. |
| `tests/` | Visual previews (`npm run previews`), JSON fixtures, test helpers and the test-only Vite config. |

## Data flow

```text
page / hook
  ├─ request builder (src/lib/*Requests.js)   → { path, options }   pure, unit-tested
  └─ requestJson(path, options)  (src/lib/authApi.js)
        axios · withCredentials · JSON or FormData · FastAPI detail → Error(message, status, detail)
        └─ ${NEXT_PUBLIC_API_BASE_URL}/api/...   (production: https://api.dinebook.arjun-aj.in)
           or same-origin /api → `next dev` rewrite → DEV_API_PROXY_TARGET (development)
```

* **API client.** Every backend call goes through `requestJson` (JSON) or
  `requestBlob` (documents, exports) directly from the browser to the API
  origin with the session cookie. There is no Next.js API proxy in production.
  The error contract (`message`, `status`, `detail`, `isAuthError`,
  `isAbortError`) is unchanged.
* **Server state.** Dashboards use TanStack Query; notifications use RTK
  Query. The browser keeps one `QueryClient` and Redux store (cleared on
  logout); each server render gets fresh instances so no state is shared
  between requests.
* **Page state.** `usePageState(page, init)` keeps a page's local state in the
  Redux `pages` slice.
* **Realtime.** `useRealtimeEvents` shares one `EventSource` on
  `/api/events/stream` (SSE) and asks pages to refetch on reconnect.
* **Preferences.** `AccountPreferencesProvider` loads the signed-in account's
  settings for the current portal (theme, date/time formatting). The saved
  theme is applied by an inline script in `<head>` before first paint.

## Styling

Tailwind 3 utilities plus hand-written CSS. **All** stylesheets are imported
once, by `src/app/globalStyles.js` (root layout), in the exact order the Vite
bundle used: component sheets first, then the global sheets (`index.css`,
`styles.css`, `design-system.css`, layout/UX layers, admin sheets,
`tailwind-theme.css`, `motion.css`). Several selectors are defined in more
than one sheet, so **this order is part of the visual contract**. Components do
not import CSS. Fonts come from `src/app/fonts.js` (`next/font/local`) and are
exposed as `--font-dm-sans*` / `--font-playfair*`, which `--font-sans`,
`--font-display` and the Tailwind `font-sans`/`font-display` stacks use.

## Testing

Node's built-in runner. `src/**/*.test.js` covers pure logic; `*.render.test.js`
files SSR-bundle a component with Vite (`tests/vite.config.mjs`, test-only) and
render it with `react-dom/server` against `tests/fixtures/*.json`;
`routeGuards.test.js` reads the `src/app` tree (`tests/support/appRoutes.js`);
`customerPages.lint.test.js` runs ESLint's `no-undef` over customer pages.
See `docs/DEVELOPMENT.md` for commands.
