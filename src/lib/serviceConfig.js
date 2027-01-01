// Public service configuration. Never put credentials in NEXT_PUBLIC_* variables.
const baseUrl = (value, fallback) =>
  (value?.trim() || fallback).replace(/\/+$/, "");

/** Base URL for the geocoding service (overridable with `NEXT_PUBLIC_GEOCODING_BASE_URL`). */
export const GEOCODING_BASE_URL = baseUrl(
  process.env.NEXT_PUBLIC_GEOCODING_BASE_URL,
  "https://photon.komoot.io",
);
/** Base URL for the postal code service (overridable with `NEXT_PUBLIC_POSTAL_API_BASE_URL`). */
export const POSTAL_API_BASE_URL = baseUrl(
  process.env.NEXT_PUBLIC_POSTAL_API_BASE_URL,
  "https://api.postalpincode.in",
);
/** Map tile URL template (overridable with `NEXT_PUBLIC_MAP_TILE_URL`). */
export const MAP_TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim() ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
// Keep the attribution consistent with the configured tile provider.
export const MAP_TILE_ATTRIBUTION =
  process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION?.trim() ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
