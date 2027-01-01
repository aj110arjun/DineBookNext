/**
 * Browser-side location details that the Next.js App Router does not expose
 * synchronously: search, hash, navigation state (React Router's
 * `location.state`), entry key and navigation type.
 *
 * - `navigate()` / `<Link>` record a pending navigation before Next.js commits it.
 * - `NextNavigationProvider` commits the pending entry once the new route has
 *   rendered and tags the history entry, so back/forward and reloads restore
 *   the same state the way React Router's history state did.
 * - Hooks read it with `useSyncExternalStore`; the server snapshot is empty so
 *   server HTML and hydration always agree.
 */

const HISTORY_KEY = "__dinebookNavigation";
const listeners = new Set();
const SERVER_SNAPSHOT = Object.freeze({
  pathname: null,
  search: "",
  hash: "",
  state: null,
  key: "default",
  navigationType: "POP",
});

let snapshot = null;
let pending = null;
let popped = false;

const randomKey = () => Math.random().toString(36).slice(2, 10);

function readHistoryEntry() {
  try {
    return window.history.state?.[HISTORY_KEY] ?? null;
  } catch {
    return null;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

/** Split an href into pathname, search and hash. */
export function parseHref(href) {
  const url = new URL(href, "http://dinebook.local");
  return { pathname: url.pathname, search: url.search, hash: url.hash };
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot() {
  if (!snapshot) {
    const entry = readHistoryEntry();
    snapshot = {
      pathname: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
      state: entry?.state ?? null,
      key: entry?.key ?? "default",
      navigationType: "POP",
    };
  }
  return snapshot;
}

export function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

/** The navigation that has been requested but not yet committed, if any. */
export function getPending() {
  return pending;
}

/** Record a navigation (PUSH or REPLACE) with its React-Router-style state. */
export function beginNavigation(href, { replace = false, state = null } = {}) {
  const target = parseHref(href);
  pending = {
    ...target,
    state: state ?? null,
    key: randomKey(),
    navigationType: replace ? "REPLACE" : "PUSH",
  };
  popped = false;
  // A query- or hash-only change keeps the same page mounted: publish it now so
  // effects comparing `location.search` do not repeat the navigation.
  if (snapshot && target.pathname === snapshot.pathname) {
    snapshot = {
      pathname: target.pathname,
      search: pending.search,
      hash: pending.hash,
      state: pending.state,
      key: pending.key,
      navigationType: pending.navigationType,
    };
    emit();
  }
}

/** Mark the next commit as a browser back/forward traversal. */
export function notePopState() {
  pending = null;
  popped = true;
}

/** Publish the URL that is now displayed, attaching pending state to its history entry. */
export function commitLocation() {
  if (typeof window === "undefined") return;
  const { pathname, search, hash } = window.location;
  const target = pending;
  let next;
  if (target && target.pathname === pathname) {
    next = {
      pathname,
      search: target.search,
      hash: target.hash,
      state: target.state,
      key: target.key,
      navigationType: target.navigationType,
    };
    pending = null;
    try {
      window.history.replaceState(
        {
          ...window.history.state,
          [HISTORY_KEY]: { state: target.state, key: target.key },
        },
        "",
      );
    } catch {
      // Without history access the state still lives in memory.
    }
  } else {
    const entry = readHistoryEntry();
    next = {
      pathname,
      search,
      hash,
      state: entry?.state ?? null,
      key: entry?.key ?? "default",
      navigationType: popped ? "POP" : (snapshot?.navigationType ?? "POP"),
    };
  }
  popped = false;
  const current = snapshot;
  if (
    current &&
    current.pathname === next.pathname &&
    current.search === next.search &&
    current.hash === next.hash &&
    current.state === next.state &&
    current.key === next.key &&
    current.navigationType === next.navigationType
  )
    return;
  snapshot = next;
  emit();
}
