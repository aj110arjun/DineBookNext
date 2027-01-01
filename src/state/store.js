/** Redux store configuration. */

import { configureStore } from "@reduxjs/toolkit";
import { notificationsApi } from "./notificationsApi.js";
import notificationToasts from "./notificationToasts.js";
import pages from "./pages.js";
import customerSession from "./customerSession.js";

/** Create a Redux store with DineBook's reducers and middleware. */
export const makeStore = () =>
  configureStore({
    reducer: {
      [notificationsApi.reducerPath]: notificationsApi.reducer,
      notificationToasts,
      pages,
      customerSession,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(notificationsApi.middleware),
  });

/** The browser's application store (server renders use a fresh store per request). */
export const store = makeStore();
