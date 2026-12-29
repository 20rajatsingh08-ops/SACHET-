"use client";

import * as React from "react";
import { AppSidebar } from "./AppSidebar";
import { AppTopbar } from "./AppTopbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--app-content-bg)] text-text-primary">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Persistent Desktop Collapsible Sidebar */}
      <div className="hidden h-full lg:flex">
        <AppSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[var(--z-drawer)] flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-surface-overlay backdrop-blur-sm"
          />
          <div className="relative z-10 flex h-full shadow-xl">
            <AppSidebar
              mobile
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Column: Sticky Topbar + Scrollable Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppTopbar onOpenMobileMenu={() => setMobileOpen(true)} />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto w-full max-w-[var(--app-content-max)]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
