"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ScoreGaugeTone = "brand" | "cyan" | "success" | "warning" | "danger";

export interface ScoreGaugeProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  tone?: ScoreGaugeTone;
  isScanning?: boolean;
  className?: string;
}

const TONE_TEXT_CLASSES: Record<ScoreGaugeTone, string> = {
  brand: "text-text-primary",
  cyan: "text-cyan-300",
  success: "text-success-400",
  warning: "text-warning-400",
  danger: "text-danger-400",
};

const TONE_STOPS: Record<ScoreGaugeTone, [string, string, string]> = {
  brand: ["var(--gauge-fill-start)", "var(--gauge-fill-mid)", "var(--gauge-fill-end)"],
  cyan: ["var(--cyan-300)", "var(--cyan-400)", "var(--accent-400)"],
  success: ["var(--success-400)", "var(--cyan-400)", "var(--success-500)"],
  warning: ["var(--warning-400)", "var(--warning-500)", "var(--danger-400)"],
  danger: ["var(--danger-300)", "var(--danger-500)", "var(--danger-600)"],
};

export function ScoreGauge({
  value,
  max = 100,
  size = 220,
  strokeWidth = 14,
  label = "Trust Score",
  sublabel,
  tone = "brand",
  isScanning = false,
  className,
}: ScoreGaugeProps) {
  const gradientId = React.useId();
  const clamped = Math.max(0, Math.min(value, max));
  const ratio = max > 0 ? clamped / max : 0;

  const center = size / 2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  // 260-degree sweep arc for a crisp telemetry gauge silhouette
  const arcFraction = 260 / 360;
  const arcLength = circumference * arcFraction;
  const activeLength = arcLength * ratio;
  const rotation = 140;

  const [stop0, stop1, stop2] = TONE_STOPS[tone];

  // Outer decorative tick marks along the 260-degree sweep
  const tickCount = 26;
  const ticks = React.useMemo(() => {
    const outerR = radius + strokeWidth * 0.85;
    const innerR = outerR - 5;
    return Array.from({ length: tickCount + 1 }, (_, i) => {
      const deg = rotation + (i / tickCount) * 260;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const r0 = isMajor ? innerR - 2 : innerR;
      return {
        x1: center + Math.cos(rad) * r0,
        y1: center + Math.sin(rad) * r0,
        x2: center + Math.cos(rad) * outerR,
        y2: center + Math.sin(rad) * outerR,
        isMajor,
      };
    });
  }, [center, radius, strokeWidth]);

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center",
        className
      )}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(clamped)}
      aria-label={`${label}: ${Math.round(clamped)} out of ${max}`}
    >
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* Subtle radial aura behind arc */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-6 rounded-full blur-2xl transition-opacity duration-500",
            isScanning ? "opacity-55 animate-pulse" : "opacity-30"
          )}
          style={{ background: "var(--gauge-glow)" }}
        />

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: stop0 }} />
              <stop offset="55%" style={{ stopColor: stop1 }} />
              <stop offset="100%" style={{ stopColor: stop2 }} />
            </linearGradient>
          </defs>

          {/* Decorative calibration ticks */}
          <g>
            {ticks.map((tick, index) => (
              <line
                key={index}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                style={{ stroke: "var(--gauge-tick)" }}
                strokeWidth={tick.isMajor ? 1.8 : 1}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Track arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            transform={`rotate(${rotation} ${center} ${center})`}
            style={{ stroke: "var(--gauge-track)" }}
          />

          {/* Active value arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${activeLength} ${circumference}`}
            transform={`rotate(${rotation} ${center} ${center})`}
            className="transition-all duration-700 ease-out"
            style={{
              filter: "drop-shadow(0 0 8px var(--gauge-glow))",
            }}
          />
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            {label}
          </span>
          <div className="mt-1 flex items-baseline gap-0.5">
            <span
              className={cn(
                "font-mono text-5xl font-bold leading-none tracking-tight tabular-nums",
                TONE_TEXT_CLASSES[tone]
              )}
            >
              {Math.round(clamped)}
            </span>
            <span className="font-mono text-sm font-medium text-text-muted">
              /{max}
            </span>
          </div>
        </div>
      </div>

      {sublabel && (
        <span className="-mt-4 inline-flex items-center whitespace-nowrap rounded-full border border-border-success bg-success-soft px-3 py-1 font-mono text-[11px] font-medium tracking-tight text-success-400">
          {sublabel}
        </span>
      )}
    </div>
  );
}
