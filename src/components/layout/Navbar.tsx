"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, SITE_CONFIG } from "@/config/site";
import { GooeyNav } from "@/components/nav/GooeyNav";
import { Badge, BrandMark, ButtonLink } from "@/components/ui";
import { Container } from "./Section";

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [hash, setHash] = React.useState("");
  const [activeHref, setActiveHref] = React.useState<string | null>(null);
  const [, startTransition] = React.useTransition();

  const navItems = React.useMemo(() => NAV_LINKS, []);

  React.useEffect(() => {
    const syncHash = () => setHash(window.location.hash || "");
    syncHash();
    setActiveHref(null);
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  React.useEffect(() => {
    const routesToPrefetch = new Set<string>(["/", "/live", "/pricing", "/docs"]);
    navItems.forEach((item) => {
      if (!item.href.includes("#")) {
        routesToPrefetch.add(item.href);
      }
    });
    routesToPrefetch.forEach((route) => {
      router.prefetch(route);
    });
  }, [navItems, router]);

  const activeNavIndex = React.useMemo(() => {
    const effective = activeHref ?? (hash ? `${pathname}${hash}` : pathname);
    if (effective === "/threat-intel") {
      const threatIdx = navItems.findIndex((item) => item.href === "/live");
      if (threatIdx !== -1) return threatIdx;
    }
    const exact = navItems.findIndex((item) => item.href === effective);
    if (exact !== -1) return exact;
    const byPath = navItems.findIndex(
      (item) =>
        item.href !== "/" &&
        !item.href.includes("#") &&
        effective.startsWith(item.href)
    );
    return byPath !== -1 ? byPath : 0;
  }, [activeHref, hash, navItems, pathname]);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavItemClick = React.useCallback(
    (item: (typeof navItems)[number]) => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setActiveHref(item.href);
      setMobileOpen(false);
      if (item.href === "/") {
        setHash("");
        if (pathname === "/") {
          if (window.location.hash) {
            window.history.replaceState(null, "", "/");
          }
          window.scrollTo({
            top: 0,
            behavior: prefersReduced ? "auto" : "smooth",
          });
          return;
        }
        startTransition(() => {
          router.push("/");
        });
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "auto" });
        });
        return;
      }
      if (item.href.startsWith("/#")) {
        const targetHash = item.href.slice(1);
        const id = targetHash.slice(1);
        setHash(targetHash);
        if (pathname === "/") {
          const targetEl = document.getElementById(id);
          if (targetEl) {
            targetEl.scrollIntoView({
              behavior: prefersReduced ? "auto" : "smooth",
              block: "start",
            });
            window.history.replaceState(null, "", targetHash);
            return;
          }
        }
      } else if (pathname === item.href) {
        setActiveHref(null);
        window.scrollTo({
          top: 0,
          behavior: prefersReduced ? "auto" : "smooth",
        });
        return;
      }
      startTransition(() => {
        router.push(item.href);
      });
    },
    [pathname, router]
  );

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 w-full overflow-x-clip transition-colors duration-200 backdrop-blur-md",
        scrolled ? "bg-bg-base/85 shadow-md" : "bg-bg-base/60"
      )}
    >
      <Container>
        <nav
          aria-label="Primary navigation"
          className="flex h-[var(--nav-height)] items-center gap-3 overflow-visible lg:justify-between lg:gap-4"
        >
          {/* Brand Mark */}
          <Link
            href="/"
            className="shrink-0 rounded-lg focus-ring"
            onClick={() => setMobileOpen(false)}
          >
            <BrandMark size="md" />
          </Link>

          {/* Single-Row Horizontally Scrollable Nav Links (Mobile / Tablet) */}
          <div
            className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto overflow-y-hidden scroll-smooth touch-pan-x pr-4 lg:hidden"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {navItems.map((item, idx) => {
              const isActive = idx === activeNavIndex;
              return (
                <Link
                  key={`mobile-inline-${item.href}-${item.label}`}
                  href={item.href}
                  prefetch={true}
                  onClick={(event) => {
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0
                    ) {
                      return;
                    }
                    event.preventDefault();
                    handleNavItemClick(item);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-ring",
                    isActive
                      ? "border-border-cyan bg-cyan-soft text-cyan-300"
                      : "border-border-subtle bg-surface-1/70 text-text-secondary hover:border-border-cyan hover:text-text-primary"
                  )}
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <Badge variant="cyan" size="sm" dot pulse>
                      {item.badge}
                    </Badge>
                  ) : null}
                </Link>
              );
            })}
          </div>

          {/* Desktop Navigation Links with GooeyNav */}
          <div className="hidden lg:inline-flex">
            <GooeyNav
              items={navItems}
              activeIndex={activeNavIndex}
              frame={false}
              color="var(--text-secondary)"
              activeTextColor="var(--text-primary)"
              onChange={(_idx, item) => handleNavItemClick(item)}
            />
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ButtonLink href={SITE_CONFIG.cta.signIn.href} variant="ghost" size="sm">
              {SITE_CONFIG.cta.signIn.label}
            </ButtonLink>
            <ButtonLink
              href={SITE_CONFIG.cta.primary.href}
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {SITE_CONFIG.cta.primary.label}
            </ButtonLink>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-primary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </Container>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 top-[var(--nav-height)] bottom-0 z-[var(--z-backdrop)] bg-surface-overlay backdrop-blur-sm lg:hidden"
          />
          <div
            id="mobile-nav-drawer"
            className="fixed inset-x-0 top-[var(--nav-height)] z-[var(--z-drawer)] border-b border-border-default bg-bg-elevated shadow-xl lg:hidden"
          >
            <Container className="py-5">
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring"
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <Badge variant="cyan" size="sm" dot pulse>
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-col gap-2.5 border-t border-border-subtle pt-5">
                <ButtonLink
                  href={SITE_CONFIG.cta.signIn.href}
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => setMobileOpen(false)}
                >
                  {SITE_CONFIG.cta.signIn.label}
                </ButtonLink>
                <ButtonLink
                  href={SITE_CONFIG.cta.primary.href}
                  variant="primary"
                  size="md"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setMobileOpen(false)}
                >
                  {SITE_CONFIG.cta.primary.label}
                </ButtonLink>
              </div>
            </Container>
          </div>
        </>
      )}
    </header>
  );
}
