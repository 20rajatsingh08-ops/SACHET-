"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export interface RouteGuardProps {
  children: React.ReactNode;
  /** Redirect unauthenticated users to /login (default: true). */
  requireAuth?: boolean;
  /** Redirect authenticated but non-onboarded users to /onboarding (default: true). */
  requireOnboarding?: boolean;
  /** For public auth routes (/login, /register): redirect signed-in users here. */
  redirectIfAuthenticated?: string;
  /** Optional custom loading skeleton. */
  fallback?: React.ReactNode;
}

function DefaultGuardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Verifying session"
      className="mx-auto flex w-full max-w-[var(--container-xl)] flex-col gap-6 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SkeletonBlock variant="circle" />
          <div className="flex w-44 flex-col gap-2">
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-3 w-24" />
          </div>
        </div>
        <SkeletonBlock variant="rect" className="h-9 w-28" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonBlock variant="card" className="h-28" />
        <SkeletonBlock variant="card" className="h-28" />
        <SkeletonBlock variant="card" className="h-28" />
        <SkeletonBlock variant="card" className="h-28" />
      </div>

      <SkeletonBlock variant="card" className="h-64" />
    </div>
  );
}

export function RouteGuard({
  children,
  requireAuth = true,
  requireOnboarding = true,
  redirectIfAuthenticated,
  fallback,
}: RouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isOnboarded, isHydrated } = useAuth();

  const redirectTarget = React.useMemo(() => {
    if (!isHydrated) return null;

    // Guest-only routes (e.g., /login, /register)
    if (redirectIfAuthenticated && isAuthenticated) {
      return isOnboarded ? redirectIfAuthenticated : "/onboarding";
    }

    // Protected routes
    if (requireAuth && !isAuthenticated) {
      const nextParam =
        pathname && pathname !== "/login"
          ? `?next=${encodeURIComponent(pathname)}`
          : "";
      return `/login${nextParam}`;
    }

    // Onboarding gate
    if (requireAuth && requireOnboarding && isAuthenticated && !isOnboarded) {
      return "/onboarding";
    }

    return null;
  }, [
    isHydrated,
    isAuthenticated,
    isOnboarded,
    requireAuth,
    requireOnboarding,
    redirectIfAuthenticated,
    pathname,
  ]);

  React.useEffect(() => {
    if (redirectTarget) {
      router.replace(redirectTarget);
    }
  }, [redirectTarget, router]);

  if (!isHydrated || redirectTarget !== null) {
    return <>{fallback ?? <DefaultGuardSkeleton />}</>;
  }

  return <>{children}</>;
}
