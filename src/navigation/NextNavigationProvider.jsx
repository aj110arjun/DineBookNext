"use client";

/**
 * Connects the DineBook navigation API (`src/navigation/index.jsx`) to the
 * Next.js App Router. Mounted once in the root layout.
 */

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { NavigationContext } from "./index.jsx";
import { commitLocation, notePopState } from "./locationStore.js";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Reads the query string in its own Suspense boundary so statically rendered
 * pages are not forced into client-side rendering by `useSearchParams()`.
 */
function SearchParamsCommit() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  useIsomorphicLayoutEffect(() => {
    commitLocation();
  }, [pathname, search]);
  return null;
}

export default function NextNavigationProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  useEffect(() => {
    const onPopState = () => notePopState();
    const onHashChange = () => commitLocation();
    // Capture phase: record the traversal before the router reacts to it.
    window.addEventListener("popstate", onPopState, true);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("popstate", onPopState, true);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const value = useMemo(
    () => ({ router, pathname: pathname ?? "/", params, memory: null }),
    [router, pathname, params],
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <SearchParamsCommit />
      </Suspense>
    </NavigationContext.Provider>
  );
}
