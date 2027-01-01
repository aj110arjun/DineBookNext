"use client";

/**
 * App-wide experience helpers: error boundary, scroll and focus restoration on navigation, and the
 * 404 page.
 */

import { Component, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "../navigation/index.jsx";

// redirect() / notFound() / bailouts signal Next.js through thrown errors whose
// digest starts with "NEXT_"; those must reach the framework's own boundaries.
const isFrameworkSignal = (error) =>
  typeof error?.digest === "string" && error.digest.startsWith("NEXT_");

export class AppErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    if (!isFrameworkSignal(error))
      console.error("DineBook screen error", error, info);
  }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (isFrameworkSignal(error)) throw error;
    return <ScreenRecovery />;
  }
}

/** Full-screen recovery message shown when a screen fails to render. */
export function ScreenRecovery() {
  return (
    <main id="main-content" className="ux-recovery" tabIndex={-1}>
      <span className="ux-eyebrow">DINEBOOK</span>
      <h1>This page couldn’t be displayed</h1>
      <p>
        Try reloading the page. If you were making a payment, check your
        reservations before paying again.
      </p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload page
      </button>
      {/* A full page load is intentional after a failed screen. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/customer">Back to discover</a>
    </main>
  );
}

/** Restore scroll position and move focus to the main content on navigation. */
export default function AppExperience() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const previousPath = useRef(null);
  // Assume online for the server render; the effect reads the real status.
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    const saved = positions.current.get(key);
    const remember = () => {
      positions.current.set(key, { top: window.scrollY, left: window.scrollX });
      if (positions.current.size > 100)
        positions.current.delete(positions.current.keys().next().value);
    };
    // Wait for the new route to render without moving focus on background refreshes.
    const frame = window.requestAnimationFrame(() => {
      previousPath.current = pathname;
      if (hash) {
        let id = hash.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {
          /* Preserve malformed hashes as literal IDs. */
        }
        const target = document.getElementById(id);
        target?.scrollIntoView({ behavior: "instant", block: "start" });
        remember();
        return;
      }
      if (navigationType === "POP" && saved)
        window.scrollTo({ ...saved, behavior: "instant" });
      else if (changedPage) window.scrollTo({ top: 0, behavior: "instant" });
      remember();
      // Search/filter changes must not steal focus from an active input.
      if (!changedPage) return;
      const heading = document.querySelector(
        ".db-portal-main h1, main h1, .hero-banner h1, h1",
      );
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    });
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
    };
  }, [pathname, hash, key, navigationType]);

  function skip(event) {
    const target = document.querySelector(".db-portal-main, main, #discover");
    if (!target) return;
    event.preventDefault();
    target.setAttribute("tabindex", "-1");
    target.focus();
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return (
    <>
      <a className="ux-skip-link" href="#main-content" onClick={skip}>
        Skip to main content
      </a>
      {offline && (
        <div className="ux-offline" role="status">
          You’re offline. Your current entries are still on this page. Reconnect
          before saving or paying.
        </div>
      )}
    </>
  );
}

/** Page shown for unknown URLs. */
export function NotFoundPage() {
  return (
    <main id="main-content" className="ux-recovery" tabIndex={-1}>
      <span className="ux-eyebrow">PAGE NOT FOUND</span>
      <h1>Let’s get you back to a table</h1>
      <p>
        This link may have changed. Browse restaurants or open your reservations
        to find what you need.
      </p>
      <Link to="/customer/restaurants">Find a restaurant</Link>
      <Link to="/customer/profile/reservations">My reservations</Link>
    </main>
  );
}
