/**
 * Read a browser-only value (storage, media queries, ...) during render
 * without breaking server rendering: the server and the hydration pass use
 * `serverValue`, then React re-renders with `read()`. `read` must return a
 * primitive (or the same object) for unchanged data.
 */

import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

export default function useBrowserValue(read, serverValue) {
  return useSyncExternalStore(subscribeNever, read, () => serverValue);
}
