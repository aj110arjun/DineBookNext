"use client";

/**
 * Composes the app-wide providers: Redux store, TanStack Query, Next.js
 * navigation and account preferences, plus the app-wide experience helpers
 * that main.jsx used to mount around the router.
 */

import { useState } from "react";
import { Provider } from "react-redux";

import AppExperience, {
  AppErrorBoundary,
} from "../../components/AppExperience.jsx";
import ConfirmDialogHost from "../../components/ConfirmDialogHost.jsx";
import AccountPreferencesProvider, {
  useAccountPreferences,
} from "../../components/preferences/AccountPreferences.jsx";
import NextNavigationProvider from "../../navigation/NextNavigationProvider.jsx";
import { makeStore, store } from "../../state/store.js";
import QueryProvider from "./QueryProvider.jsx";

/** Applies the signed-in account's preferences (formerly the root `App` component). */
function ApplyAccountPreferences() {
  useAccountPreferences();
  return null;
}

/** Application-only composition, rendered by the root layout. Features never import this module. */
export default function AppProviders({ children }) {
  // Server renders get a store per request; the browser keeps the shared one.
  const [reduxStore] = useState(() =>
    typeof window === "undefined" ? makeStore() : store,
  );
  return (
    <Provider store={reduxStore}>
      <QueryProvider>
        <NextNavigationProvider>
          <AccountPreferencesProvider>
            <AppExperience />
            <AppErrorBoundary>
              <ApplyAccountPreferences />
              {children}
              <ConfirmDialogHost />
            </AppErrorBoundary>
          </AccountPreferencesProvider>
        </NextNavigationProvider>
      </QueryProvider>
    </Provider>
  );
}
