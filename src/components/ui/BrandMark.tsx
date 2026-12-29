import Image from "next/image";
import * as React from "react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

export interface BrandMarkProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ICON_SIZES = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

const TEXT_SIZES = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
};

export function BrandMark({
  showWordmark = true,
  size = "md",
  className,
}: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/sachet-logo-icon.png"
        alt="SACHET Logo"
        width={40}
        height={40}
        priority
        className={cn("shrink-0 object-contain", ICON_SIZES[size])}
      />

      {showWordmark && (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-semibold tracking-tight text-text-primary",
            TEXT_SIZES[size]
          )}
        >
          <span>{SITE_CONFIG.name}</span>
          {SITE_CONFIG.accentLabel ? (
            <span className="rounded border border-border-cyan bg-cyan-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
              {SITE_CONFIG.accentLabel}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}
