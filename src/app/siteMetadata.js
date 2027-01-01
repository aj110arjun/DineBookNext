/** Site-wide metadata values shared by the root layout and public pages. */

export const SITE_NAME = "DineBook";
export const SITE_TITLE = "DineBook — Your table, beautifully kept";
export const SITE_DESCRIPTION =
  "Discover restaurants, compare menus, and book a table for your next meal.";
// Canonical frontend origin. Override with NEXT_PUBLIC_SITE_URL for previews.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://dinebook.arjun-aj.in";

/** Metadata for signed-in portal screens: titled, but kept out of search indexes. */
export const privatePage = (title) => ({
  title,
  robots: { index: false, follow: false },
});
