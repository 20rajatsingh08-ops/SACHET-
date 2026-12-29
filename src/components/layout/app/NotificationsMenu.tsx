"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { INITIAL_NOTIFICATIONS } from "@/data/notifications";
import type { AlertSeverity } from "@/types/app";
import { cn } from "@/lib/utils";
import { DropdownMenu } from "@/components/ui/DropdownMenu";

const SEVERITY_DOT_VAR: Record<AlertSeverity, string> = {
  critical: "var(--severity-critical-dot)",
  high: "var(--severity-high-dot)",
  medium: "var(--severity-medium-dot)",
  low: "var(--severity-low-dot)",
  info: "var(--severity-info-dot)",
};

export function NotificationsMenu() {
  const [items, setItems] = React.useState(INITIAL_NOTIFICATIONS);
  const unreadCount = items.filter((item) => item.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <DropdownMenu
      align="right"
      widthClass="w-80 max-w-[calc(100vw-2rem)]"
      trigger={({ open, buttonProps }) => (
        <button
          type="button"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className={cn(
            "relative inline-flex h-9 w-9 items-center justify-center rounded-lg border text-text-secondary transition-colors cursor-pointer focus-ring",
            open
              ? "border-border-cyan bg-cyan-softer text-cyan-300"
              : "border-border-default bg-surface-1 hover:border-border-strong hover:text-text-primary"
          )}
          {...buttonProps}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger-500 ring-2 ring-surface-1"
            />
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-primary">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-cyan-300 transition-colors hover:bg-cyan-soft focus-ring cursor-pointer"
              >
                <CheckCheck className="h-3 w-3" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <ul className="divide-y divide-border-subtle">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  role="menuitem"
                  onClick={close}
                  className={cn(
                    "flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-3/60 focus-ring",
                    item.unread && "bg-cyan-softer/60"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: SEVERITY_DOT_VAR[item.severity] }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-text-primary">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                      {item.detail}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-text-muted">
                      {item.timestamp}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-border-subtle px-4 py-2.5 text-center">
            <Link
              href="/incidents"
              role="menuitem"
              onClick={close}
              className="text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
            >
              View all incidents
            </Link>
          </div>
        </div>
      )}
    </DropdownMenu>
  );
}
