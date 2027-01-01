import { SITE_URL } from "./siteMetadata.js";

/** Public discovery pages are crawlable; account and portal screens are not. */
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: ["/customer", "/customer/restaurants", "/manager/register"],
      disallow: [
        "/customer/profile",
        "/customer/settings",
        "/customer/saved-restaurants",
        "/customer/restaurants/",
        "/admin",
        "/manager/",
        "/chef",
        "/api/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
