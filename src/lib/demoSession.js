/** Development-only demo customer session helpers. */

import { demoSessionKey } from "../data/demoCustomer.js";

/**
 * True when the local-only demo customer preview is active. Always false in
 * production builds: Next.js replaces `process.env.NODE_ENV` with
 * `"production"`, so the storage read is removed from the bundle.
 */
export function isDemoCustomerSession() {
  if (process.env.NODE_ENV === "production") return false;
  try {
    return sessionStorage.getItem(demoSessionKey) === "active";
  } catch {
    return false;
  }
}

/** End the local demo customer session (development builds only). */
export function endDemoCustomerSession() {
  if (process.env.NODE_ENV === "production") return;
  try {
    sessionStorage.removeItem(demoSessionKey);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
