"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bot,
  EyeOff,
  FileBarChart2,
  Film,
  Globe,
  History,
  LayoutDashboard,
  Link2,
  Mail,
  MessageSquare,
  Plug,
  ScanSearch,
  Settings,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppNavIconKey, AppNavLink } from "@/config/app-nav";
import { Badge } from "@/components/ui/Badge";

const NAV_ICONS: Record<AppNavIconKey, React.ReactNode> = {
  dashboard: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
  scan: <ScanSearch className="h-4 w-4" aria-hidden="true" />,
  website: <Link2 className="h-4 w-4" aria-hidden="true" />,
  message: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
  email: <Mail className="h-4 w-4" aria-hidden="true" />,
  media: <Film className="h-4 w-4" aria-hidden="true" />,
  privacy: <EyeOff className="h-4 w-4" aria-hidden="true" />,
  advisor: <Bot className="h-4 w-4" aria-hidden="true" />,
  threat_intel: <Globe className="h-4 w-4" aria-hidden="true" />,
  incidents: <ShieldAlert className="h-4 w-4" aria-hidden="true" />,
  history: <History className="h-4 w-4" aria-hidden="true" />,
  reports: <FileBarChart2 className="h-4 w-4" aria-hidden="true" />,
  integrations: <Plug className="h-4 w-4" aria-hidden="true" />,
  settings: <Settings className="h-4 w-4" aria-hidden="true" />,
};

export interface NavItemProps {
  item: AppNavLink;
  active: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function NavItem({
  item,
  active,
  collapsed = false,
  onNavigate,
}: NavItemProps) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex items-center rounded-lg border text-sm font-medium transition-all duration-150 focus-ring",
        collapsed
          ? "h-10 w-10 justify-center px-0 mx-auto"
          : "h-9 w-full gap-2.5 px-3",
        active
          ? "border-[var(--sidebar-item-active-border)] bg-[var(--sidebar-item-active-bg)] text-[var(--sidebar-item-active-text)]"
          : "border-transparent text-text-secondary hover:bg-[var(--sidebar-item-hover)] hover:text-text-primary"
      )}
    >
      {/* Active left indicator rail */}
      {active && !collapsed && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 -left-px w-0.5 rounded-full bg-cyan-400"
        />
      )}

      <span
        className={cn(
          "shrink-0 transition-colors",
          active
            ? "text-cyan-300"
            : "text-text-muted group-hover:text-text-primary"
        )}
      >
        {NAV_ICONS[item.icon]}
      </span>

      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.badge && (
            <Badge variant={item.badgeVariant ?? "default"} size="sm">
              {item.badge}
            </Badge>
          )}
        </>
      )}

      {/* Collapsed Tooltip */}
      {collapsed && (
        <span
          role="tooltip"
          className="app-nav-tooltip pointer-events-none absolute left-[calc(100%+0.75rem)] z-[var(--z-tooltip)] hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-text-primary group-hover:inline-flex group-focus-visible:inline-flex"
        >
          <span>{item.label}</span>
          {item.badge && (
            <Badge variant={item.badgeVariant ?? "default"} size="sm">
              {item.badge}
            </Badge>
          )}
        </span>
      )}
    </Link>
  );
}
