import * as React from "react";
import { cn } from "@/lib/utils";
import type { DashboardKpi } from "@/data/dashboard";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { IconBox } from "@/components/ui/IconBox";

const BADGE_MAP: Record<DashboardKpi["accent"], BadgeVariant> = {
  cyan: "cyan",
  accent: "accent",
  purple: "purple",
  success: "success",
  warning: "warning",
  danger: "danger",
};

const SPARKLINE_COLOR_MAP: Record<DashboardKpi["accent"], string> = {
  cyan: "var(--sparkline-bar)",
  accent: "var(--sparkline-bar)",
  purple: "var(--sparkline-bar-purple)",
  success: "var(--sparkline-bar-success)",
  warning: "var(--sparkline-bar)",
  danger: "var(--sparkline-bar-danger)",
};

const ACCENT_RAIL_MAP: Record<DashboardKpi["accent"], string> = {
  cyan: "var(--kpi-accent-cyan)",
  accent: "var(--kpi-accent-accent)",
  purple: "var(--kpi-accent-purple)",
  success: "var(--kpi-accent-success)",
  warning: "var(--kpi-accent-warning)",
  danger: "var(--kpi-accent-danger)",
};

export interface KpiTileProps {
  metric: DashboardKpi;
  icon: React.ReactNode;
  className?: string;
}

export function KpiTile({ metric, icon, className }: KpiTileProps) {
  const maxVal = Math.max(...metric.sparkline, 1);

  return (
    <article
      className={cn(
        "kpi-card relative flex h-full flex-col overflow-hidden rounded-xl p-5",
        className
      )}
    >
      {/* Tokenized top accent bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-80"
        style={{ backgroundColor: ACCENT_RAIL_MAP[metric.accent] }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            {metric.label}
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-text-primary tabular-nums sm:text-3xl">
            {metric.value}
          </p>
        </div>

        <IconBox
          tone={metric.accent}
          size="md"
        >
          {icon}
        </IconBox>
      </div>

      {/* Sparkline + Trend Delta */}
      <div className="mt-4 flex items-end justify-between gap-3 pt-1">
        <div className="flex flex-col gap-1">
          {metric.delta && (
            <Badge variant={BADGE_MAP[metric.accent]} size="sm" className="w-fit">
              {metric.delta}
            </Badge>
          )}
          {metric.hint && (
            <span className="text-[11px] text-text-muted">{metric.hint}</span>
          )}
        </div>

        <div
          aria-hidden="true"
          className="flex h-10 items-end gap-1 shrink-0"
        >
          {metric.sparkline.map((pt, idx) => {
            const pct = Math.max(16, Math.round((pt / maxVal) * 100));
            const isPeak = idx === metric.sparkline.length - 1;
            return (
              <span
                key={idx}
                className="w-1.5 rounded-t-xs transition-all"
                style={{
                  height: `${pct}%`,
                  backgroundColor: isPeak
                    ? ACCENT_RAIL_MAP[metric.accent]
                    : SPARKLINE_COLOR_MAP[metric.accent],
                }}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
}
