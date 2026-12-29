"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import "./ActivityRibbon.css";

export interface ActivityRibbonDatum {
  label: string;
  value: number;
}

export interface ActivityRibbonProps {
  data: ActivityRibbonDatum[];
  label: string;
  unit?: string;
  colorToken?: string;
  height?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

interface Point2D {
  x: number;
  y: number;
}

function buildSmoothTrace(pts: Point2D[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;

  let d = `M ${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function RollingReadout({
  formatted,
  unit,
}: {
  formatted: string;
  unit?: string;
}) {
  return (
    <div className="activity-ribbon__readout" aria-live="polite">
      <span className="activity-ribbon__digits">
        {formatted.split("").map((ch, idx) => {
          const digit = Number.isInteger(Number(ch)) && ch.trim() !== "" ? Number(ch) : null;
          if (digit === null) {
            return <span key={`${idx}-${ch}`}>{ch}</span>;
          }
          return (
            <span key={idx} className="activity-ribbon__digit-slot" aria-hidden="true">
              <span
                className="activity-ribbon__digit-rail"
                style={{ transform: `translateY(-${digit * 1.15}em)` }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
        <span className="sr-only">{formatted}</span>
      </span>
      {unit ? <span className="activity-ribbon__unit">{unit}</span> : null}
    </div>
  );
}

export function ActivityRibbon({
  data,
  label,
  unit = "",
  colorToken = "var(--cyan-400)",
  height = 190,
  formatValue,
  className,
}: ActivityRibbonProps) {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = React.useState(640);
  const [activeIndex, setActiveIndex] = React.useState<number>(() =>
    Math.max(0, data.length - 1)
  );
  const [isDragging, setIsDragging] = React.useState(false);

  const gradId = React.useId();
  const clipId = React.useId();

  React.useEffect(() => {
    setActiveIndex(Math.max(0, data.length - 1));
  }, [data.length]);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver((entries) => {
      const nextW = entries[0]?.contentRect.width;
      if (nextW && nextW > 40) {
        setStageWidth(Math.round(nextW));
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const padX = 16;
  const padY = 16;
  const plotW = Math.max(120, stageWidth - padX * 2);
  const plotH = Math.max(80, height - padY * 2);

  const { pts, tracePath, areaPath } = React.useMemo(() => {
    if (data.length === 0) {
      return { pts: [] as Point2D[], tracePath: "", areaPath: "" };
    }
    const vals = data.map((d) => d.value);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = maxV - minV || 1;

    const computed = data.map((d, idx) => {
      const x =
        data.length === 1
          ? padX + plotW / 2
          : padX + (idx / (data.length - 1)) * plotW;
      const normY = (d.value - minV) / span;
      const y = padY + (1 - normY) * plotH;
      return { x, y };
    });

    const line = buildSmoothTrace(computed);
    const first = computed[0];
    const last = computed[computed.length - 1];
    const bottomY = padY + plotH;
    const area = `${line} L ${last.x.toFixed(2)},${bottomY.toFixed(2)} L ${first.x.toFixed(2)},${bottomY.toFixed(2)} Z`;

    return { pts: computed, tracePath: line, areaPath: area };
  }, [data, plotH, plotW]);

  const safeIndex = Math.min(Math.max(0, activeIndex), Math.max(0, data.length - 1));
  const activeDatum = data[safeIndex];
  const activePt = pts[safeIndex];

  const updateIndexFromClientX = React.useCallback(
    (clientX: number) => {
      const el = stageRef.current;
      if (!el || data.length <= 1) return;
      const rect = el.getBoundingClientRect();
      const relX = Math.min(
        Math.max(0, clientX - rect.left - padX),
        Math.max(1, rect.width - padX * 2)
      );
      const ratio = relX / Math.max(1, rect.width - padX * 2);
      const idx = Math.round(ratio * (data.length - 1));
      setActiveIndex(Math.min(Math.max(0, idx), data.length - 1));
    },
    [data.length]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (data.length === 0) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(data.length - 1, prev + 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(data.length - 1);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(data.length - 1, prev + 3));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 3));
    }
  };

  if (data.length === 0) {
    return (
      <div className={cn("activity-ribbon", className)}>
        <div className="rounded-xl border border-border-subtle bg-bg-surface p-6 text-center text-xs text-text-secondary">
          No telemetry points available for this timeframe yet.
        </div>
      </div>
    );
  }

  const formattedVal = formatValue
    ? formatValue(activeDatum.value)
    : Number.isInteger(activeDatum.value)
      ? String(activeDatum.value)
      : activeDatum.value.toFixed(1);

  const stampPct =
    stageWidth > 0 && activePt
      ? Math.min(92, Math.max(8, (activePt.x / stageWidth) * 100))
      : 50;

  // Hide axis ticks that would collide near the active scrubber stamp or tight widths
  const maxVisibleTicks = stageWidth < 420 ? 4 : 7;
  const stride = Math.max(1, Math.ceil(data.length / maxVisibleTicks));

  return (
    <div className={cn("activity-ribbon", className)}>
      <div className="activity-ribbon__header">
        <span className="activity-ribbon__title">{label}</span>
        <RollingReadout formatted={formattedVal} unit={unit} />
      </div>

      <div
        ref={stageRef}
        role="slider"
        tabIndex={0}
        aria-label={`${label} timeline scrubber`}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, data.length - 1)}
        aria-valuenow={safeIndex}
        aria-valuetext={`${activeDatum.label}: ${formattedVal}${unit ? ` ${unit}` : ""}`}
        onKeyDown={handleKeyDown}
        onPointerDown={(e) => {
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateIndexFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (isDragging || e.pointerType === "mouse") {
            updateIndexFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className="activity-ribbon__stage"
      >
        <svg
          viewBox={`0 0 ${stageWidth} ${height}`}
          height={height}
          className="activity-ribbon__svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colorToken} stopOpacity="0.34" />
              <stop offset="100%" stopColor={colorToken} stopOpacity="0.02" />
            </linearGradient>
            <clipPath id={clipId}>
              <rect
                x={0}
                y={0}
                width={activePt ? activePt.x : stageWidth}
                height={height}
              />
            </clipPath>
          </defs>

          {/* Base muted curve */}
          {tracePath ? (
            <path
              d={tracePath}
              fill="none"
              stroke={colorToken}
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null}

          {/* Clipped active gradient fill + illuminated curve up to scrubber */}
          <g clipPath={`url(#${clipId})`}>
            {areaPath ? <path d={areaPath} fill={`url(#${gradId})`} /> : null}
            {tracePath ? (
              <path
                d={tracePath}
                fill="none"
                stroke={colorToken}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ) : null}
          </g>

          {/* Vertical hairline & glowing marker */}
          {activePt ? (
            <g>
              <line
                x1={activePt.x}
                y1={padY / 2}
                x2={activePt.x}
                y2={height - padY / 2}
                className="activity-ribbon__hairline"
              />
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="8"
                fill={colorToken}
                className="activity-ribbon__marker-glow"
              />
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="4.5"
                fill={colorToken}
                className="activity-ribbon__marker-core"
              />
            </g>
          ) : null}
        </svg>

        <div
          className="activity-ribbon__stamp"
          style={{ left: `${stampPct}%` }}
        >
          {activeDatum.label}
        </div>
      </div>

      <div className="activity-ribbon__axis" aria-hidden="true">
        {data.map((d, idx) => {
          const isEdge = idx === 0 || idx === data.length - 1;
          if (!isEdge && idx % stride !== 0) return null;
          const pt = pts[idx];
          if (!pt) return null;
          const nearStamp =
            activePt && Math.abs(pt.x - activePt.x) < 44;
          const pct = Math.min(94, Math.max(6, (pt.x / stageWidth) * 100));
          return (
            <span
              key={d.label}
              className="activity-ribbon__axis-tick"
              style={{
                left: `${pct}%`,
                opacity: nearStamp ? 0 : 1,
              }}
            >
              {d.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
