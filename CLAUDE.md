# DineBook Frontend — Claude Code guide

Next.js app for four portals — customer, manager, chef and platform admin — talking to the FastAPI backend in the sibling repo `../DineBookBackend`. Migrated from React + Vite; see `MIGRATION.md`.

## Stack
- Next.js 16 App Router, React 19, **plain JavaScript/JSX** (no TypeScript; `jsconfig.json` maps `@/*` to `src/*`; don't add `.ts` files unless asked)
- Server state: TanStack Query v5 (client in `src/app/queryClient.js`, keys in `src/services/queryKeys.js`) plus RTK Query for notifications (`src/state/notificationsApi.js`)
- Client state: Redux Toolkit (`src/state/store.js`: `makeStore`, `pages`, `customerSession`, `notificationToasts`)
- HTTP: axios via `requestJson` in `src/lib/authApi.js`, straight from the browser to the API origin
- Styling: per-page/component CSS in `src/assets/css/` + Tailwind 3; all imported by `src/app/globalStyles.js`; design tokens in `design-system.css`; fonts via `next/font/local` in `src/app/fonts.js`
- Icons: `lucide-react`; maps: Leaflet (imported lazily in the browser); QR: `qrcode` / `jsqr`

## Commands
```bash
npm run dev          # next dev on :5173, rewrites /api -> DEV_API_PROXY_TARGET or http://127.0.0.1:8000
npm run build        # next build
npm start            # serve the build on :5173
npm run lint         # ESLint 9 flat config (eslint-config-next); must report 0 errors
npm test             # every src/**/*.test.js (Node 22+)
npm run test:auth    # plus test:api, test:reservations, test:floors, test:dashboard, ... (see package.json)
npm run previews     # visual previews in tests/ on :5174 (Vite, test tooling only)
npm run format       # Prettier (format:check verifies)
npm run check        # lint + format:check + test + build
```

## Layout
```
src/
  app/                    # App Router: layout.jsx, globalStyles.js, fonts.js, siteMetadata.js, routes per portal
    customer/ admin/ manager/ chef/   # page.jsx = Server Component exporting metadata + rendering one screen
    queryClient.js providers/         # shared QueryClient, AppProviders, QueryProvider
  navigation/             # Link/useNavigate/useLocation/useParams/useSearchParams/Navigate/Outlet on next/link + next/navigation
  features/<portal>/      # screens: admin, chef, customer, manager, shared (+ features/<portal>/api/*Api.js)
  components/             # auth guards/layouts, routing/RouteLayouts.jsx, portal frames, ui/, landing/, notifications/, forms/
  hooks/ lib/ state/ services/ data/
tests/                    # *-preview.html/.jsx, fixtures/*.json, support/ (test router, app route table), vite.config.mjs (tests only)
```
Deeper docs: `docs/ARCHITECTURE.md`, `docs/AUTH_FLOW.md`, `docs/DEVELOPMENT.md` (env vars), `docs/CODING_STANDARDS.md`, `docs/CODE_QUALITY_AUDIT.md` (known debt), `docs/TABLE_HOLDS.md`.

## Conventions
- Components are function components in `PascalCase.jsx`, default-exported; helpers/hooks in `camelCase.js`. Inside `src/`, import with relative paths and explicit `.js`/`.jsx` extensions; `src/app` route files use `@/…`.
- `page.jsx`/`layout.jsx` stay Server Components: export `metadata` (`privatePage("Title")` for signed-in screens) and render one Client Component. Add `"use client"` only to modules that `src/app` imports directly.
- Navigate only through `src/navigation/index.jsx`; never import `react-router-dom`. Pass `state` with `navigate(to, { state })`/`<Link state>` as before.
- Never read `window`, `document`, `localStorage`, `sessionStorage` or `navigator` during render or at module top level (pages are server-rendered): use effects, event handlers, `useBrowserValue` or `useSyncExternalStore` with a server snapshot.
- Put business/format logic in `src/lib/*.js` (pure, testable) and keep pages focused on rendering.
- Each page/component with custom styling has a matching `src/assets/css/<Name>.css`, imported **only** from `src/app/globalStyles.js` at a deliberate position (cascade order is part of the visual contract).
- `react/prop-types` is off; contracts are covered by tests instead.
- Use `queryKeys` factories for TanStack Query keys — don't inline arrays.

## API conventions
- Always call the backend through `requestJson(path, { method, body, fallbackMessage, signal })` (or `requestBlob` for files) from `src/lib/authApi.js`. It sends cookies (`withCredentials`), JSON-encodes object bodies (passes `FormData` through), and turns FastAPI `detail` into an `Error` with a user-facing `message`, `status` and raw `detail`. Use `isAuthError`/`isAbortError` instead of parsing messages.
- Build paths/bodies for critical flows with the tested builders in `src/lib/reservationRequests.js` and `src/lib/floorRequests.js`.
- Paths are relative `/api/...`; `API_BASE` = `NEXT_PUBLIC_API_BASE_URL` (empty in dev → same-origin `next dev` rewrite). No Next.js route handlers or proxies for the API.
- Realtime: `src/lib/useRealtimeEvents.js` consumes the backend SSE stream (`/api/events/stream`); REST remains the source of truth.

## Auth & authorization
- Auth is an HTTP-only cookie set by the backend; the frontend never reads or stores tokens.
- Guards: `ProtectedRoute` (customer, in `src/app/customer/(shell)/(protected)/layout.jsx`), `ManagerProtectedRoute`/`ChefProtectedRoute`/`AdminProtectedRoute` (via `src/components/routing/RouteLayouts.jsx` in the portal layouts), `*GuestOnlyRoute` for sign-in pages. New protected pages go inside the matching guarded segment; `src/lib/routeGuards.test.js` enforces it.
- Session-check failures follow `resolveSessionCheckFailure` in `src/lib/sessionGuard.js`: only 401/403 sign the user out.
- The demo customer (`isDemoCustomerSession()`) is development-only (`process.env.NODE_ENV`).
- Frontend guards are UX only — authorization is enforced by the backend.

## Testing
- Node's built-in runner (`node --test`); tests sit next to code as `src/lib/*.test.js`/`src/state/*.test.js`.
- `*.render.test.js` files SSR-bundle a component with Vite (`configFile: "tests/vite.config.mjs"`) and render it with `react-dom/server`; wrap navigation-dependent components in `MemoryRouter`/`StaticRouter` from `loadTestRouter()` (`tests/support/testRouter.js`).
- Before finishing a change: `npm run check`.

## Security rules
- Only `NEXT_PUBLIC_*` variables reach the browser — never put secrets in them.
- Never read, print or commit `.env*`; `.env.example` lists variable names.
- Don't render untrusted HTML (`dangerouslySetInnerHTML`) from API/AI responses (the theme script in `src/app/layout.jsx` is a static string).

## Deployment
- Vercel, framework preset Next.js; production API origin from `NEXT_PUBLIC_API_BASE_URL` in the Vercel project.
- Do **not** deploy, promote or change Vercel project settings, and do not commit or push, without explicit approval from the owner.
