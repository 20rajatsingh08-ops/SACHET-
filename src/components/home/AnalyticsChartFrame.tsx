"use client";

import * as React from "react";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnalyticsDatum, AnalyticsRangeKey } from "@/data/features";
import { ActivityRibbon, type ActivityRibbonDatum } from "@/components/charts/ActivityRibbon";
import { Chip } from "@/components/ui";

export interface AnalyticsChartFrameProps {
  title: string;
  subtitle: string;
  range: AnalyticsRangeKey;
  onRangeChange: (range: AnalyticsRangeKey) => void;
  points: AnalyticsDatum[];
}

type SeriesKey = "blocked" | "deepfakes" | "riskTrend";

const SERIES_CONFIG: Record<
  SeriesKey,
  {
    label: string;
    unit: string;
    colorToken: string;
    indicatorClass: string;
  }
> = {
  blocked: {
    label: "Blocked Threats",
    unit: "K",
    colorToken: "var(--chart-bar-primary)",
    indicatorClass: "h-2.5 w-2.5 rounded-xs",
  },
  deepfakes: {
    label: "Deepfakes Flagged",
    unit: "K",
    colorToken: "var(--chart-bar-secondary)",
    indicatorClass: "h-2.5 w-2.5 rounded-xs",
  },
  riskTrend: {
    label: "Risk Trend Index",
    unit: "idx",
    colorToken: "var(--chart-trend-stroke)",
    indicatorClass: "h-0.5 w-4 rounded-full",
  },
};

const RANGE_OPTIONS: { key: AnalyticsRangeKey; label: string }[] = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
];

export function AnalyticsChartFrame({
  title,
  subtitle,
  range,
  onRangeChange,
  points,
}: AnalyticsChartFrameProps) {
  const [activeSeries, setActiveSeries] = React.useState<SeriesKey>("blocked");

  const ribbonData: ActivityRibbonDatum[] = React.useMemo(
    () =>
      points.map((pt) => ({
        label: pt.label,
        value: pt[activeSeries],
      })),
    [points, activeSeries]
  );

  const seriesMeta = SERIES_CONFIG[activeSeries];

  return (
    <div className="dashboard-frame overflow-hidden rounded-2xl">
      {/* Top gradient edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-brand opacity-70"
      />

      {/* Dashboard Frame Header */}
      <div className="dashboard-header flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-cyan bg-cyan-soft text-cyan-300">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
            <p className="font-mono text-[11px] text-text-muted">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Select analytics time range"
            className="flex items-center gap-1.5"
          >
            {RANGE_OPTIONS.map((option) => (
              <Chip
                key={option.key}
                active={range === option.key}
                size="sm"
                onClick={() => onRangeChange(option.key)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Series Legend Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select telemetry series">
          {(Object.keys(SERIES_CONFIG) as SeriesKey[]).map((key) => {
            const cfg = SERIES_CONFIG[key];
            const selected = activeSeries === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveSeries(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-colors focus-ring cursor-pointer",
                  selected
                    ? "border-border-cyan bg-surface-2 text-text-primary"
                    : "border-transparent text-text-secondary hover:border-border-subtle hover:text-text-primary"
                )}
              >
                <span
                  className={cfg.indicatorClass}
                  style={{ backgroundColor: cfg.colorToken }}
                  aria-hidden="true"
                />
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-text-muted">
          Scrub or use arrow keys to inspect
        </span>
      </div>

      {/* Responsive Interactive ActivityRibbon */}
      <div className="p-5 sm:p-6">
        <ActivityRibbon
          data={ribbonData}
          label={seriesMeta.label}
          unit={seriesMeta.unit}
          colorToken={seriesMeta.colorToken}
          height={210}
        />
      </div>
    </div>
  );
}
