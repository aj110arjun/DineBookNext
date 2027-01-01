"use client";

import { useEffect } from "react";
import { ScreenRecovery } from "../components/AppExperience.jsx";

/** Route-level error boundary: same recovery screen as the app error boundary. */
export default function RouteError({ error }) {
  useEffect(() => {
    console.error("DineBook screen error", error);
  }, [error]);
  return <ScreenRecovery />;
}
