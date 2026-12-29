"use client";

import { Menu, ScanSearch } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ConnectionStatusChip } from "@/components/system/ConnectionStatusChip";
import { Breadcrumbs } from "./Breadcrumbs";
import { NotificationsMenu } from "./NotificationsMenu";
import { UserMenu } from "./UserMenu";

export interface AppTopbarProps {
  onOpenMobileMenu: () => void;
}

export function AppTopbar({ onOpenMobileMenu }: AppTopbarProps) {
  return (
    <header className="app-topbar sticky top-0 z-[var(--z-sticky)] flex w-full shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-primary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring cursor-pointer lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <Breadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <ConnectionStatusChip className="hidden md:inline-flex" />

        <ButtonLink
          href="/scan"
          variant="outline"
          size="sm"
          leftIcon={<ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />}
          className="hidden sm:inline-flex"
        >
          Quick Scan
        </ButtonLink>

        <ButtonLink
          href="/scan"
          variant="outline"
          size="sm"
          aria-label="Quick Scan"
          className="h-9 w-9 px-0 sm:hidden"
        >
          <ScanSearch className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>

        <NotificationsMenu />
        <UserMenu />
      </div>
    </header>
  );
}
