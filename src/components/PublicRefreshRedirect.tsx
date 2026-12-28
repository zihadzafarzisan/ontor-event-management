"use client";

import { useEffect, useRef } from "react";
import { FEATURES } from "@/features/feature-flags";

const PUBLIC_EXACT_ROUTES = new Set([
  "/events",
  "/services",
  "/gallery",
  "/faq",
  "/privacy-policy",
  "/terms",
  "/cookie-policy",
  "/cancellation-policy",
]);

const PUBLIC_PREFIX_ROUTES = ["/events/", "/services/"];

function isPublicStorefrontSubpage(pathname: string): boolean {
  if (!pathname || pathname === "/") return false;
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (PUBLIC_EXACT_ROUTES.has(normalized)) return true;
  return PUBLIC_PREFIX_ROUTES.some((prefix) => normalized.startsWith(prefix));
}

function isBrowserReload(): boolean {
  if (typeof window === "undefined" || typeof performance === "undefined") {
    return false;
  }

  const navEntries = performance.getEntriesByType(
    "navigation"
  ) as PerformanceNavigationTiming[];
  if (navEntries.length > 0) {
    return navEntries[0].type === "reload";
  }

  // Legacy fallback for older browsers
  const legacyNav = (
    performance as Performance & { navigation?: { type?: number } }
  ).navigation;
  return legacyNav?.type === 1;
}

/**
 * Redirects browser refresh (reload) on public storefront sub-pages back to `/`,
 * while keeping interactive form pages (`/planner`, `/vendors/apply`),
 * protected/transactional routes (`/my`, `/admin`, `/rsvp`, `/pay`),
 * and direct external links untouched.
 */
export function PublicRefreshRedirect() {
  const checkedRef = useRef(false);

  useEffect(() => {
    if (!FEATURES.refreshRedirectHome || checkedRef.current) return;
    checkedRef.current = true;

    const currentPath = window.location.pathname;
    if (isPublicStorefrontSubpage(currentPath) && isBrowserReload()) {
      window.location.replace("/");
    }
  }, []);

  return null;
}
