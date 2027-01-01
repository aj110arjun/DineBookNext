"use client";

/**
 * DineBook navigation API on top of the Next.js App Router.
 *
 * Pages keep the small React-Router-shaped API they were written against
 * (`useNavigate`, `useLocation`, `useParams`, `useSearchParams`, `<Link to>`,
 * `<Navigate>`, `<Outlet>`), but every navigation goes through `next/link` and
 * the router from `next/navigation`. `NextNavigationProvider` (root layout)
 * feeds the context; `MemoryRouter` feeds it in Node render tests and the
 * visual previews, where no Next.js router is mounted.
 */

import NextLink from "next/link";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  beginNavigation,
  getPending,
  getServerSnapshot,
  getSnapshot,
  parseHref,
  subscribe,
} from "./locationStore.js";

export { matchPath } from "./matchPath.js";

// One context object per name, even if this module is bundled more than once
// (Node render tests load page bundles and the test router separately).
function sharedContext(name, defaultValue) {
  const key = Symbol.for(`dinebook.navigation.${name}`);
  globalThis[key] ??= createContext(defaultValue);
  return globalThis[key];
}

export const NavigationContext = sharedContext("location", null);
const OutletSlotContext = sharedContext("outletSlot", null);
const OutletDataContext = sharedContext("outletData", undefined);

const EMPTY_PARAMS = Object.freeze({});

function useNavigationContext() {
  const context = useContext(NavigationContext);
  if (!context)
    throw new Error(
      "DineBook navigation hooks need NextNavigationProvider or MemoryRouter.",
    );
  return context;
}

/** Turn a string or `{ pathname, search, hash }` into an absolute href. */
export function resolveTo(to, currentPathname = "/") {
  if (to && typeof to === "object") {
    const pathname = to.pathname ?? currentPathname;
    const search = to.search
      ? to.search.startsWith("?")
        ? to.search
        : `?${to.search}`
      : "";
    const hash = to.hash
      ? to.hash.startsWith("#")
        ? to.hash
        : `#${to.hash}`
      : "";
    return `${pathname}${search}${hash}`;
  }
  const value = String(to ?? "");
  if (value.startsWith("?") || value.startsWith("#"))
    return `${currentPathname}${value}`;
  return value;
}

function normalizeParams(params) {
  if (!params) return EMPTY_PARAMS;
  const result = {};
  for (const [name, value] of Object.entries(params)) {
    // Optional catch-all segments (`[[...section]]`) arrive as arrays.
    const joined = Array.isArray(value) ? value.join("/") : value;
    if (joined === undefined || joined === "") continue;
    try {
      result[name] = decodeURIComponent(joined);
    } catch {
      result[name] = joined;
    }
  }
  return result;
}

/** Current location: `{ pathname, search, hash, state, key }`. */
export function useLocation() {
  const { pathname, memory } = useNavigationContext();
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    if (memory) return memory.location;
    if (store.pathname === pathname)
      return {
        pathname,
        search: store.search,
        hash: store.hash,
        state: store.state,
        key: store.key,
      };
    // The route has rendered but the store has not caught up yet.
    const pending = getPending();
    if (pending?.pathname === pathname)
      return {
        pathname,
        search: pending.search,
        hash: pending.hash,
        state: pending.state,
        key: pending.key,
      };
    return { pathname, search: "", hash: "", state: null, key: "default" };
  }, [memory, pathname, store]);
}

/** "POP" for initial loads and back/forward, otherwise "PUSH" or "REPLACE". */
export function useNavigationType() {
  const { memory } = useNavigationContext();
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return memory ? "POP" : store.navigationType;
}

/** Dynamic route params, decoded, with optional catch-alls joined to strings. */
export function useParams() {
  const { params, memory } = useNavigationContext();
  return useMemo(
    () => (memory ? memory.params : normalizeParams(params)),
    [memory, params],
  );
}

/** `navigate(to, { replace, state })`, or `navigate(-1)` for history steps. */
export function useNavigate() {
  const { router, pathname, memory } = useNavigationContext();
  return useCallback(
    (to, options = {}) => {
      if (memory) return;
      if (typeof to === "number") {
        window.history.go(to);
        return;
      }
      const href = resolveTo(to, pathname);
      beginNavigation(href, options);
      if (options.replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [memory, pathname, router],
  );
}

/** `[searchParams, setSearchParams]` backed by the current URL query. */
export function useSearchParams() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const setSearchParams = useCallback(
    (next, options) => {
      const value =
        typeof next === "function" ? next(new URLSearchParams(search)) : next;
      const query = new URLSearchParams(value).toString();
      navigate(query ? `?${query}` : "?", options);
    },
    [navigate, search],
  );
  return [searchParams, setSearchParams];
}

const isPlainLeftClick = (event) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.altKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  (!event.currentTarget?.target || event.currentTarget.target === "_self");

/** Client-side link built on `next/link`. Accepts `to`, `replace` and `state`. */
export const Link = forwardRef(function Link(
  { to, replace = false, state, onClick, prefetch, ...props },
  ref,
) {
  const context = useNavigationContext();
  const href = resolveTo(to, context.pathname);
  if (context.memory)
    return <a ref={ref} href={href} onClick={onClick} {...props} />;
  function handleClick(event) {
    onClick?.(event);
    if (!event.defaultPrevented && isPlainLeftClick(event))
      beginNavigation(href, { replace, state });
  }
  return (
    <NextLink
      ref={ref}
      href={href}
      replace={replace}
      scroll={false}
      prefetch={prefetch}
      onClick={handleClick}
      {...props}
    />
  );
});

/** Navigate as soon as it renders (React Router's `<Navigate>`). */
export function Navigate({ to, replace = false, state }) {
  const navigate = useNavigate();
  const { pathname } = useNavigationContext();
  const href = resolveTo(to, pathname);
  useEffect(() => {
    navigate(href, { replace, state });
    // Navigate once per target, like React Router.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href]);
  return null;
}

/**
 * Lets a layout hand its `children` to a client component that renders
 * `<Outlet />`, so route guards keep their React Router shape.
 */
export function OutletSlot({ content, children }) {
  return (
    <OutletSlotContext.Provider value={content}>
      {children}
    </OutletSlotContext.Provider>
  );
}

/** Render the nested route content, optionally passing data to `useOutletContext()`. */
export function Outlet({ context }) {
  const content = useContext(OutletSlotContext);
  if (context === undefined) return content ?? null;
  return (
    <OutletDataContext.Provider value={context}>
      {content ?? null}
    </OutletDataContext.Provider>
  );
}

/** Data passed by the closest parent `<Outlet context={...}>`. */
export function useOutletContext() {
  return useContext(OutletDataContext);
}

/**
 * Static navigation context for Node render tests and visual previews.
 * Mirrors React Router's `MemoryRouter initialEntries` and `params`.
 */
export function MemoryRouter({ initialEntries = ["/"], params, children }) {
  const entry = initialEntries.at(-1);
  const href = typeof entry === "string" ? entry : resolveTo(entry);
  const value = useMemo(() => {
    const { pathname, search, hash } = parseHref(href);
    return {
      pathname,
      params: params ?? EMPTY_PARAMS,
      router: null,
      memory: {
        params: params ?? EMPTY_PARAMS,
        location: {
          pathname,
          search,
          hash,
          state: (typeof entry === "object" && entry?.state) || null,
          key: "default",
        },
      },
    };
  }, [entry, href, params]);
  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

/** Server-render helper for tests: `<StaticRouter location="/path">`. */
export function StaticRouter({ location = "/", params, children }) {
  return (
    <MemoryRouter initialEntries={[location]} params={params}>
      {children}
    </MemoryRouter>
  );
}
