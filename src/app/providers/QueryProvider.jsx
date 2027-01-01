/**
 * Provides the shared TanStack Query client and, in development only, the lazily loaded devtools.
 */

import { lazy, Suspense, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient, queryClient } from "../queryClient.js";

const Devtools =
  process.env.NODE_ENV !== "production"
    ? lazy(() =>
        import("@tanstack/react-query-devtools").then((module) => ({
          default: module.ReactQueryDevtools,
        })),
      )
    : null;

/** Wrap the app in the shared QueryClient; adds the devtools panel in development. */
export default function QueryProvider({ children }) {
  // Never share a cache between server requests; the browser keeps the shared
  // client that authApi clears on logout.
  const [client] = useState(() =>
    typeof window === "undefined" ? createQueryClient() : queryClient,
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      {Devtools ? (
        <Suspense fallback={null}>
          <Devtools initialIsOpen={false} />
        </Suspense>
      ) : null}
    </QueryClientProvider>
  );
}
