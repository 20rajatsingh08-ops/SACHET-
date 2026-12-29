"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { ROUTE_LABELS } from "@/config/app-nav";
import { cn } from "@/lib/utils";

function formatSegment(segment: string): string {
  const mapped = ROUTE_LABELS[segment];
  if (mapped) return mapped;
  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export interface BreadcrumbsProps {
  className?: string;
}

export function Breadcrumbs({ className }: BreadcrumbsProps) {
  const pathname = usePathname() ?? "/dashboard";
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => ({
    label: formatSegment(segment),
    href: `/${segments.slice(0, index + 1).join("/")}`,
    isLast: index === segments.length - 1,
  }));

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex min-w-0 items-center gap-1.5 text-xs sm:text-sm", className)}
    >
      <Link
        href="/dashboard"
        aria-label="Dashboard home"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring"
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>

      {crumbs.length > 0 && (
        <ol className="flex min-w-0 items-center gap-1.5">
          {crumbs.map((crumb) => (
            <li
              key={crumb.href}
              className="flex min-w-0 items-center gap-1.5"
            >
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-text-subtle"
                aria-hidden="true"
              />
              {crumb.isLast ? (
                <span
                  aria-current="page"
                  className="truncate font-semibold text-text-primary"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="truncate text-text-secondary transition-colors hover:text-cyan-300 focus-ring rounded-sm"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
