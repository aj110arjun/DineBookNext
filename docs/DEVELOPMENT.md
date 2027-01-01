# Development setup

## Requirements

* **Node.js 22.12 or newer.** Next.js 16 needs Node 20.9+, and `npm test`
  passes a glob to `node --test`, which needs Node 22.
* npm 9+ (the repository ships a `package-lock.json`).
* The backend from `../DineBookBackend` running locally (default
  `http://127.0.0.1:8000`) for anything beyond static pages.

## First run

```bash
npm ci
cp .env.example .env.local   # optional: only to override defaults
npm run dev                  # http://localhost:5173
```

The dev server keeps port **5173** so the backend's `FRONTEND_URL` and the
Google OAuth development callback registered for the Vite app keep working.
With `NEXT_PUBLIC_API_BASE_URL` empty, `next dev` rewrites `/api/*` to
`DEV_API_PROXY_TARGET` (default `http://127.0.0.1:8000`), so API calls and the
session cookie stay same-origin. Restart the dev server after editing
`.env.local`.

## Environment variables

Only variables prefixed `NEXT_PUBLIC_` reach the browser, and they are
**public**: they are embedded in the built JavaScript. Never put secrets in
them. Google OAuth, Razorpay, Cloudinary and database credentials belong in the
backend environment. `.env.example` lists every supported name; do not commit
`.env*` files with real values.

| Variable | Used by | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `src/lib/authApi.js`, `next.config.mjs` | empty (same origin) | Origin of the FastAPI backend, no trailing slash. Production: `https://api.dinebook.arjun-aj.in`. The backend must list the frontend origin in `FRONTEND_URL`/`FRONTEND_PUBLIC_URL` for credentialed CORS. |
| `DEV_API_PROXY_TARGET` | `next.config.mjs` (`next dev` only) | `http://127.0.0.1:8000` | Where the development `/api` rewrite forwards. Ignored by production builds and when `NEXT_PUBLIC_API_BASE_URL` is set. |
| `NEXT_PUBLIC_SITE_URL` | `src/app/siteMetadata.js` | `https://dinebook.arjun-aj.in` | Canonical frontend origin for metadata, `robots.txt` and `sitemap.xml`. |
| `NEXT_PUBLIC_GEOCODING_BASE_URL` | `src/lib/serviceConfig.js` | `https://photon.komoot.io` | Photon-compatible address search and reverse geocoding. |
| `NEXT_PUBLIC_POSTAL_API_BASE_URL` | `src/lib/serviceConfig.js` | `https://api.postalpincode.in` | India PIN-code lookup on manager registration. |
| `NEXT_PUBLIC_MAP_TILE_URL` | `src/lib/serviceConfig.js` | OpenStreetMap tiles | Leaflet tile URL template. |
| `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION` | `src/lib/serviceConfig.js` | OpenStreetMap attribution | Must match the tile provider's terms. |

`NEXT_PUBLIC_*` values are read at build time: change them in the Vercel
project settings and redeploy.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | `next dev` on `0.0.0.0:5173` with the development `/api` rewrite. |
| `npm run build` | Production build into `.next/`. |
| `npm start` | Serves the production build on port 5173. |
| `npm run format` / `npm run format:check` | Prettier write / verify. |
| `npm run lint` / `npm run lint:fix` | ESLint 9 flat config (`eslint-config-next` core-web-vitals + project rules). Fails on errors; warnings are known debt. |
| `npm test` | Every `src/**/*.test.js` file. |
| `npm run test:auth` | API client, session-guard rules, route-guard coverage of `src/app`, customer session, password change. |
| `npm run test:api` | API client and dashboard request/key contracts. |
| `npm run test:reservations` | Availability/create/cancel/status request contracts, pricing, preorder menu, cart offers. |
| `npm run test:floors` | Floor/zone/table request contracts and floor layout rendering. |
| `npm run test:dashboard` | Manager dashboard logic, endpoint regression, render test, dashboard query keys. |
| `npm run test:state`, `test:lint-guards`, `test:*` | Focused suites; see `package.json`. |
| `npm run previews` | Vite server for the visual previews on port 5174. |
| `npm run check` | `lint`, `format:check`, `test` and `build` in sequence — run before opening a PR. |

Render tests (`*.render.test.js`) bundle components with Vite using
`tests/vite.config.mjs` and write a temporary bundle under `node_modules/.…`,
which they delete afterwards. Vite is a dev dependency for this and the
previews only; the application is built by Next.js.

## Visual previews

`tests/*-preview.html` pages render individual screens against synthetic data
with network access blocked. Run `npm run previews` and open, for example,
`http://localhost:5174/tests/manager-ai-preview.html`.

## Editor settings

`.editorconfig` sets UTF-8, LF, 2-space indentation and a final newline.
Prettier 3 formats all code, CSS, JSON and HTML (`.prettierrc.json`: Prettier's
defaults written out — 80 columns, double quotes, semicolons, trailing commas).
Markdown, build output and the lockfile are excluded (`.prettierignore`).

```bash
npm run format        # rewrite files
npm run format:check  # verify; part of npm run check
```

Prettier and ESLint do not overlap: the ESLint config has no stylistic rules.

## Sharing a dev server

To expose the dev server over ngrok, tunnel port 5173. `next.config.mjs`
allows `*.ngrok-free.dev` as a development origin. Set the backend's
`FRONTEND_PUBLIC_URL` to the tunnel origin so CORS and email links match.
