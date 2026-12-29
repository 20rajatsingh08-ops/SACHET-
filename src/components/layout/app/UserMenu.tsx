"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";

export function UserMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleSignOut = (close: () => void) => {
    close();
    logout();
    router.push("/login");
  };

  return (
    <DropdownMenu
      align="right"
      widthClass="w-60"
      trigger={({ open, buttonProps }) => (
        <button
          type="button"
          aria-label="Open user account menu"
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-lg border px-1.5 pr-2.5 transition-colors cursor-pointer focus-ring",
            open
              ? "border-border-cyan bg-cyan-softer"
              : "border-border-default bg-surface-1 hover:border-border-strong"
          )}
          {...buttonProps}
        >
          <Avatar initials={user?.avatarInitials ?? "CG"} size="sm" online className="h-6.5 w-6.5 text-[10px]" />
          <span className="hidden max-w-[7rem] truncate text-xs font-medium text-text-primary sm:inline">
            {user?.name ?? "Analyst"}
          </span>
          <ChevronDown
            className={cn(
              "hidden h-3.5 w-3.5 text-text-muted transition-transform sm:inline",
              open && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>
      )}
    >
      {({ close }) => (
        <div className="flex flex-col">
          <div className="border-b border-border-subtle px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-text-primary">
                {user?.name ?? "SACHET User"}
              </p>
              <Badge variant="cyan" size="sm">
                {user?.role ?? "analyst"}
              </Badge>
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] text-text-muted">
              {user?.email ?? "session@cyberguard.ai"}
            </p>
          </div>

          <div className="flex flex-col p-1.5">
            <Link
              href="/settings"
              role="menuitem"
              onClick={close}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-3 hover:text-text-primary focus-ring"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Account Profile
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={close}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-3 hover:text-text-primary focus-ring"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Workspace Settings
            </Link>
          </div>

          <div className="border-t border-border-subtle p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleSignOut(close)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-danger-300 transition-colors hover:bg-danger-soft hover:text-danger-300 focus-ring cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </DropdownMenu>
  );
}
