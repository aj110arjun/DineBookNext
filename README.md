# DineBook Frontend

Responsive Next.js application for the DineBook customer, manager, chef and platform administrator portals. It is built with Next.js 16 (App Router), React 19, TanStack Query, Redux Toolkit, Tailwind CSS with per-page stylesheets, and Lucide icons. API requests go through an axios client that sends the backend's HttpOnly session cookie with every request (`withCredentials`).

## Documentation

| Document | Contents |
| --- | --- |
| [MIGRATION.md](MIGRATION.md) | React (Vite) → Next.js migration report: routes, dependencies, validation |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Setup, environment variables, scripts, visual previews |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Source layout, data flow, state, styling and testing architecture |
| [docs/AUTH_FLOW.md](docs/AUTH_FLOW.md) | Session cookie, portal guards, failure handling, adding protected pages |
| [docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) | Conventions for new and refactored code |
| [docs/CODE_QUALITY_AUDIT.md](docs/CODE_QUALITY_AUDIT.md) | Latest audit findings, changes and remaining technical debt |
| `docs/*.md` (others) | Feature notes: AI assistants, ledgers, settings, floor zones, UX |

## Requirements

- Node.js 22.12 or newer (Next.js 16 needs 20.9+; `npm test` uses Node 22's glob support)
- The DineBook API (`../DineBookBackend`) for account, restaurant, menu, reservation and floor data

## Run locally

```bash
npm ci
npm run dev
```

The app runs on `http://localhost:5173` (the same port as the former Vite server, so backend CORS and the Google OAuth development callback keep working). With `NEXT_PUBLIC_API_BASE_URL` empty, `next dev` rewrites `/api` to `DEV_API_PROXY_TARGET` (default `http://127.0.0.1:8000`), keeping API calls and the session cookie same-origin during development. To override configuration, copy `.env.example` to `.env.local`. All variables are described in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#environment-variables).

`NEXT_PUBLIC_*` values are public and embedded at build time; never put secrets in them. Keep Google OAuth secrets, Razorpay secrets, Cloudinary credentials and database credentials in the backend environment. The development rewrite is not part of a production build: set `NEXT_PUBLIC_API_BASE_URL=https://api.dinebook.arjun-aj.in` for production.

## Scripts

```bash
npm run dev          # Next.js dev server (port 5173) with the /api rewrite
npm run build        # production build in .next/
npm start            # serve the production build (port 5173)
npm run lint         # ESLint (0 errors expected); lint:fix applies safe fixes
npm run format       # Prettier; format:check verifies
npm test             # every src/**/*.test.js
npm run test:auth    # API client, session guards, route-guard coverage
npm run check        # lint + format:check + test + build, run before a pull request
```

Focused suites (`test:reservations`, `test:floors`, `test:dashboard`, `test:api`, …) are listed in `package.json` and [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#scripts).

To share a development frontend over ngrok, expose port 5173 and set the backend's `FRONTEND_PUBLIC_URL` to the public frontend origin for CORS and email links.

## Portals and routes

| Portal | Main routes | Main features |
| --- | --- | --- |
| Customer | `/customer`, `/customer/restaurants`, `/customer/restaurants/:restaurantId/:section?`, `/customer/restaurants/:restaurantId/booking`, `/customer/profile/...` (reservations, orders, wallet, transactions), `/customer/saved-restaurants`, `/customer/settings`, sign-in/registration/recovery pages | Discovery, restaurant details and menus, table booking with preorders and offers, wallet and payments, reviews, AI support |
| Manager | `/manager/register`, `/manager/login`, `/manager/pending`, `/manager/dashboard`, `/manager/reservations`, `/manager/tables`, `/manager/menu`, `/manager/offers`, `/manager/payments`, `/manager/revenue`, `/manager/staff`, `/manager/operating-hours`, `/manager/spot-order`, `/manager/reviews`, profile and settings | Restaurant application, dashboard, reservations and desk orders, floors/zones/tables, menu, offers, payments and ledger, chef staff, AI assistant |
| Chef | `/chef/login`, `/chef/dashboard`, `/chef/orders`, `/chef/menu`, `/chef/service-hours`, `/chef/revenue`, `/chef/change-password`, profile and settings | Kitchen dashboard and order workflow, menu, wallet, first-login password change |
| Platform admin | `/admin/login`, `/admin/dashboard`, `/admin/requests`, `/admin/restaurants`, `/admin/offers`, `/admin/transactions`, `/admin/revenue`, `/admin/reviews`, profile and settings | Manager application review, restaurant oversight and suspension, offers, transactions, revenue, review moderation |

`src/app` is the source of truth for routes (one `page.jsx` per route; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#route-tree)). Protected pages check the matching portal session before rendering (see [docs/AUTH_FLOW.md](docs/AUTH_FLOW.md)). `/` redirects to `/customer`; unknown paths redirect to `/customer/login`.

## API behavior

`src/lib/authApi.js` provides `requestJson` and `requestBlob`, which send the session cookie, encode JSON bodies (FormData passes through), and turn FastAPI `detail` responses into user-facing errors. Requests go straight from the browser to `NEXT_PUBLIC_API_BASE_URL` (no server-side proxy in production); in development `next dev` rewrites `/api` to the backend. The backend must allow the frontend origin with credentialed CORS.

The customer discovery page and landing-page sections include curated presentation data in `src/data`. Account actions and restaurant, menu, floor, reservation, order, staff and administration data come from the API. Live updates arrive over the backend's server-sent event stream (`/api/events/stream`); REST remains the source of truth.

For customer Google sign-in, configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the backend. The sign-in popup opens `${NEXT_PUBLIC_API_BASE_URL}/api/auth/customer/google/login` and the backend's callback posts the result back to the page. Locally the registered callback stays `http://localhost:5173/api/auth/customer/google/callback` (served through the `next dev` rewrite). The migration did not change any redirect URL. Google sign-in requests only basic identity information.

## Project structure

```text
src/
├── app/                       # Next.js App Router
│   ├── layout.jsx             # <html>, fonts, theme script, global styles, providers, metadata
│   ├── globalStyles.js        # every stylesheet in production cascade order
│   ├── customer/ admin/ manager/ chef/   # routes (page.jsx / layout.jsx per segment)
│   ├── [...unknown]/          # unknown URLs → /customer/login
│   ├── not-found.jsx error.jsx global-error.jsx robots.js sitemap.js
│   ├── queryClient.js         # Shared TanStack Query client
│   └── providers/             # AppProviders, QueryProvider
├── navigation/                # Link, useNavigate, useLocation, … on next/link + next/navigation
├── features/
│   ├── customer/              # Customer screens
│   ├── manager/               # Manager screens (+ api/)
│   ├── chef/                  # Chef screens (+ api/)
│   ├── admin/                 # Admin screens (+ api/)
│   └── shared/                # Screens shared by portals (orders, revenue wallet)
├── components/
│   ├── auth/                  # Route guards, SessionCheckScreen, sign-in layouts
│   ├── routing/               # Guard + shell compositions used by portal layouts
│   ├── manager/ chef/ admin/  # Portal frames and widgets
│   ├── customer/ landing/     # Customer shell, landing sections, AI widget
│   ├── ui/                    # Shells, LoadingState, skeletons, transitions
│   └── notifications/ forms/ preferences/ profile/
├── hooks/                     # Dashboard and AI data hooks, useBrowserValue
├── lib/                       # API client, request builders, domain logic + tests
├── state/                     # Redux slices, usePageState, RTK Query notifications
├── services/queryKeys.js      # TanStack Query key factory
├── data/                      # Curated landing content, dev-only demo customer
└── assets/                    # css/ (global and per-page stylesheets), fonts/
tests/                         # Visual previews, JSON fixtures, test helpers, test-only Vite config
docs/                          # Architecture, auth, development, standards, audit, features
```

## Demo customer (development only)

`src/lib/demoSession.js` lets customer pages render with a local demo identity when the demo flag is set in `sessionStorage`. It never creates or authenticates a backend account and is removed from production builds. The sign-in page currently shows no button for it; see [docs/AUTH_FLOW.md](docs/AUTH_FLOW.md#development-only-demo-customer).

## Deployment

The app deploys to Vercel as a Next.js project (framework preset **Next.js**; no `vercel.json` is needed — the former SPA rewrite to `index.html` was removed).

1. In the Vercel project settings set `NEXT_PUBLIC_API_BASE_URL=https://api.dinebook.arjun-aj.in` (and any other `NEXT_PUBLIC_*` overrides) for Production and Preview.
2. Keep the custom domain `dinebook.arjun-aj.in` on the project.
3. Deploy (`vercel --prod`, or push to the production branch).

The backend keeps `FRONTEND_URL`/`FRONTEND_PUBLIC_URL=https://dinebook.arjun-aj.in` for credentialed CORS. See [MIGRATION.md](MIGRATION.md#10-run-locally-and-deploy-to-vercel).
