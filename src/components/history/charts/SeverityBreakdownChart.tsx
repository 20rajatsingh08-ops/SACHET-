"use client";

import * as React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { HistoryRecord } from "@/lib/api/contracts";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Card } from "@/components/ui";

const SERIES_META: {
  key: ScannerRiskLevel;
  label: string;
  colorVar: string;
}[] = [
  { key: "critical", label: "Critical", colorVar: "var(--severity-critical-dot)" },
  { key: "high", label: "High", colorVar: "var(--severity-high-dot)" },
  { key: "medium", label: "Medium", colorVar: "var(--severity-medium-dot)" },
  { key: "low", label: "Low", colorVar: "var(--severity-low-dot)" },
  { key: "unknown", label: "Unknown", colorVar: "var(--text-muted)" },
];

export interface SeverityBreakdownChartProps {
  records: HistoryRecord[];
}

export function SeverityBreakdownChart({
  records,
}: SeverityBreakdownChartProps) {
  const counts = React.useMemo(() => {
    const map: Record<ScannerRiskLevel, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      unknown: 0,
    };
    for (const r of records) {
      map[r.riskLevel] = (map[r.riskLevel] ?? 0) + 1;
    }
    return SERIES_META.map((meta) => ({
      ...meta,
      value: map[meta.key],
    })).filter((entry) => entry.value > 0);
  }, [records]);

  return (
    <Card variant="default" padding="md" className="flex h-full flex-col gap-3">
      <div>
        <h2 className="text-sm font-semibold text-text-primary">
          Severity Distribution
        </h2>
        <p className="text-[11px] text-text-muted">
          Live breakdown including explicit Unknown states
        </p>
      </div>

      {counts.length === 0 ? (
        <div className="flex h-60 items-center justify-center rounded-xl border border-border-subtle bg-bg-elevated text-xs text-text-muted">
          No history records to visualize.
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-4 sm:flex-row">
          <div className="h-52 w-full sm:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={counts}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="58%"
                  outerRadius="84%"
                  paddingAngle={3}
                  stroke="var(--bg-base)"
                  strokeWidth={2}
                >
                  {counts.map((entry) => (
                    <Cell key={entry.key} fill={entry.colorVar} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--chart-tooltip-bg)",
                    borderColor: "var(--chart-tooltip-border)",
                    borderRadius: "var(--radius-lg)",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                  }}
                  itemStyle={{ color: "var(--text-primary)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="flex w-full flex-col gap-2 sm:w-1/2">
            {SERIES_META.map((meta) => {
              const found = counts.find((c) => c.key === meta.key)?.value ?? 0;
              return (
                <li
                  key={meta.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-text-secondary">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: meta.colorVar }}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </span>
                  <span className="font-mono font-semibold text-text-primary tabular-nums">
                    {found}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
