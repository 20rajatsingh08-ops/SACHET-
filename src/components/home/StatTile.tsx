import * as React from "react";
import { cn } from "@/lib/utils";
import type { StatTileData } from "@/data/home";

const TONE_VALUE_CLASSES: Record<StatTileData["tone"], string> = {
  cyan: "text-cyan-300",
  purple: "text-purple-300",
  success: "text-success-400",
  danger: "text-danger-300",
  accent: "text-accent-300",
};

const TONE_ICON_CLASSES: Record<StatTileData["tone"], string> = {
  cyan: "bg-cyan-soft text-cyan-300 border-border-cyan",
  purple: "bg-purple-soft text-purple-300 border-border-purple",
  success: "bg-success-soft text-success-400 border-border-success",
  danger: "bg-danger-soft text-danger-300 border-border-danger",
  accent: "bg-accent-soft text-accent-300 border-accent-500/35",
};

export interface StatTileProps {
  label: string;
  value: string;
  delta?: string;
  tone?: StatTileData["tone"];
  icon?: React.ReactNode;
  className?: string;
}

export function StatTile({
  label,
  value,
  delta,
  tone = "cyan",
  icon,
  className,
}: StatTileProps) {
  return (
    <div className={cn("stat-tile rounded-xl p-3.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
          {label}
        </span>
        {icon && (
          <span
            className={cn(
              "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
              TONE_ICON_CLASSES[tone]
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-lg font-semibold tracking-tight text-text-primary tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "font-mono text-[11px] font-medium whitespace-nowrap",
              TONE_VALUE_CLASSES[tone]
            )}
          >
            {delta}
          </span>
        )}
      </div>
    </div>
  );
}
