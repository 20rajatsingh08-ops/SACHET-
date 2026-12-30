"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion, useScroll } from "framer-motion";
import { Galaxy } from "@/components/effects/Galaxy";
import { SachetCursor, SachetCursorProvider } from "@/components/effects/SachetCursor";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

const CHROMELESS_PREFIXES = [
  "/login",
  "/register",
  "/onboarding",
  "/dashboard",
  "/scan",
  "/scans",
  "/scanners",
  "/privacy",
  "/advisor",
  "/ai-advisor",
  "/threat-intel",
  "/incidents",
  "/history",
  "/reports",
  "/integrations",
  "/settings",
];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const { scrollYProgress } = useScroll();
  const hideMarketingChrome = CHROMELESS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (hideMarketingChrome) {
    return (
      <MotionConfig reducedMotion="user">
        <SachetCursorProvider>
          {children}
          <SachetCursor />
        </SachetCursorProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SachetCursorProvider>
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="pointer-events-none fixed top-0 right-0 left-0 z-[var(--z-nav)] h-[2px] origin-left bg-gradient-cyan-accent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-bg-base"
        >
          <Galaxy
            density={0.55}
            glowIntensity={0.28}
            flareIntensity={0.9}
            starSpeed={0.25}
            starSize={0.55}
            twinkleIntensity={0.18}
            speed={0.55}
            hueShift={185}
            transparent
            opacity={0.85}
          />
        </div>
        <div className="relative z-0 flex min-h-screen flex-col">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" className="flex-1 pt-[var(--nav-height)] outline-none" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </div>
        <SachetCursor />
      </SachetCursorProvider>
    </MotionConfig>
  );
}
