/**
 * Next.js configuration for the DineBook frontend.
 *
 * The browser talks to the FastAPI backend directly at NEXT_PUBLIC_API_BASE_URL
 * (cookies are sent with `withCredentials`). The only rewrite is a
 * development convenience that mirrors the old Vite `/api` proxy: when no API
 * origin is configured, `next dev` forwards `/api/*` to DEV_API_PROXY_TARGET so
 * cookies stay same-origin on localhost. Production builds never proxy.
 */

const isDevelopment = process.env.NODE_ENV === "development";
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const devProxyTarget = (
  process.env.DEV_API_PROXY_TARGET?.trim() || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// Former React Router <Navigate> routes. Temporary (307) so they can change later.
const legacyRedirects = [
  ["/", "/customer"],
  ["/admin", "/admin/dashboard"],
  ["/admin/orders", "/admin/dashboard"],
  ["/manager", "/manager/dashboard"],
  ["/manager/orders", "/manager/reservations"],
  ["/manager/floors", "/manager/tables"],
  ["/chef", "/chef/dashboard"],
  ["/customer/profile/reviews", "/customer/profile"],
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Accept ngrok's changing public subdomain in development, as the Vite server did.
  allowedDevOrigins: ["*.ngrok-free.dev"],
  async redirects() {
    return legacyRedirects.map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    }));
  },
  async rewrites() {
    if (!isDevelopment || apiBase) return [];
    return [
      { source: "/api/:path*", destination: `${devProxyTarget}/api/:path*` },
    ];
  },
};

export default nextConfig;
