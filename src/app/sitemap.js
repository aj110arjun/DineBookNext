import { SITE_URL } from "./siteMetadata.js";

/** Public, indexable pages. */
export default function sitemap() {
  return [
    { path: "/customer", priority: 1 },
    { path: "/customer/restaurants", priority: 0.8 },
    { path: "/customer/login", priority: 0.3 },
    { path: "/customer/register", priority: 0.3 },
    { path: "/manager/register", priority: 0.4 },
  ].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "daily",
    priority,
  }));
}
