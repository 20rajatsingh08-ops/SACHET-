"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { APP_NAV_GROUPS } from "@/config/app-nav";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { BrandMark } from "@/components/ui/BrandMark";
import { NavItem } from "./NavItem";

export interface AppSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobile?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export function AppSidebar({
  collapsed = false,
  onToggleCollapse,
  mobile = false,
  onCloseMobile,
  className,
}: AppSidebarProps) {
  const pathname = usePathname() ?? "/dashboard";
  const router = useRouter();
  const { user, logout } = useAuth();

  const isCollapsed = mobile ? false : collapsed;

  const isRouteActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = () => {
    onCloseMobile?.();
    logout();
    router.push("/login");
  };

  return (
    <aside
      aria-label="Workspace navigation"
      className={cn(
        "app-sidebar flex h-full shrink-0 flex-col transition-[width] duration-200 ease-out",
        !mobile &&
          (isCollapsed
            ? "w-[var(--sidebar-width-collapsed)]"
            : "w-[var(--sidebar-width)]"),
        mobile && "w-[var(--sidebar-width)] max-w-[85vw]",
        className
      )}
    >
      {/* Sidebar Header */}
      <div
        className={cn(
          "flex h-[var(--topbar-height)] shrink-0 items-center border-b border-border-subtle px-4",
          isCollapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link
          href="/dashboard"
          onClick={onCloseMobile}
          className="rounded-lg focus-ring"
          aria-label="SACHET Dashboard"
        >
          <BrandMark showWordmark={!isCollapsed} size="sm" />
        </Link>

        {mobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          !isCollapsed &&
          onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              aria-expanded={!isCollapsed}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )
        )}
      </div>

      {/* Expand Trigger (Desktop Collapsed Only) */}
      {!mobile && isCollapsed && onToggleCollapse && (
        <div className="flex justify-center border-b border-border-subtle py-2.5">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            aria-expanded={!isCollapsed}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-cyan-300 focus-ring cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Scrollable Grouped Navigation */}
      <nav
        className={cn(
          "flex-1 overflow-y-auto py-4",
          isCollapsed ? "px-2" : "px-3"
        )}
      >
        <div className="flex flex-col gap-5">
          {APP_NAV_GROUPS.map((group, groupIndex) => (
            <div key={group.id} className="flex flex-col gap-1">
              {isCollapsed ? (
                groupIndex > 0 && (
                  <div
                    aria-hidden="true"
                    className="mx-2 my-1 h-px bg-border-subtle"
                  />
                )
              ) : (
                <p className="mb-1 px-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--sidebar-section-label)]">
                  {group.label}
                </p>
              )}

              <ul className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <NavItem
                      item={item}
                      active={isRouteActive(item.href)}
                      collapsed={isCollapsed}
                      onNavigate={onCloseMobile}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Compact User Profile & Logout Footer */}
      <div
        className={cn(
          "shrink-0 border-t border-border-subtle p-3",
          isCollapsed && "flex flex-col items-center gap-2 px-2"
        )}
      >
        {isCollapsed ? (
          <>
            <Avatar initials={user?.avatarInitials ?? "CG"} size="sm" online />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-text-muted transition-colors hover:border-border-danger hover:bg-danger-soft hover:text-danger-300 focus-ring cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-1/80 p-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar initials={user?.avatarInitials ?? "CG"} size="sm" online />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text-primary">
                  {user?.name ?? "Analyst"}
                </p>
                <p className="truncate font-mono text-[10px] text-text-muted">
                  {user?.email ?? "demo@cyberguard.ai"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-danger-soft hover:text-danger-300 focus-ring cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
