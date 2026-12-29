"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RiskTrendPoint } from "@/data/history";
import { Card } from "@/components/ui";

export interface RiskTrendChartProps {
  data: RiskTrendPoint[];
}

export function RiskTrendChart({ data }: RiskTrendChartProps) {
  const scansGradId = React.useId();
  const flaggedGradId = React.useId();

  return (
    <Card variant="default" padding="md" className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">
            Risk Volume &amp; Scan Trend
          </h2>
          <p className="text-[11px] text-text-muted">
            7-day rolling scans vs. flagged threats
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: "var(--chart-series-1)" }}
              aria-hidden="true"
            />
            Total Scans
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: "var(--chart-series-5)" }}
              aria-hidden="true"
            />
            Flagged
          </span>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id={scansGradId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--chart-series-1)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="var(--chart-series-1)"
                  stopOpacity={0.02}
                />
              </linearGradient>
              <linearGradient id={flaggedGradId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--chart-series-5)"
                  stopOpacity={0.38}
                />
                <stop
                  offset="95%"
                  stopColor="var(--chart-series-5)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="var(--chart-grid-line)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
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
            <Area
              type="monotone"
              dataKey="scans"
              name="Total Scans"
              stroke="var(--chart-series-1)"
              strokeWidth={2}
              fill={`url(#${scansGradId})`}
            />
            <Area
              type="monotone"
              dataKey="flagged"
              name="Flagged"
              stroke="var(--chart-series-5)"
              strokeWidth={2}
              fill={`url(#${flaggedGradId})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
