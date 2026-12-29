import { Gauge } from "lucide-react";
import type { ScannerConfidenceBand } from "@/types/scanners";
import { Badge, Card } from "@/components/ui";

export interface ConfidencePanelProps {
  percent: number | null;
  band: ScannerConfidenceBand;
}

export function ConfidencePanel({ percent, band }: ConfidencePanelProps) {
  const displayPct = percent !== null ? Math.max(0, Math.min(100, percent)) : 0;

  return (
    <Card variant="default" padding="md" className="report-panel flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
          Model &amp; Evidence Confidence
        </span>
        <Gauge className="h-5 w-5 text-accent-400" aria-hidden="true" />
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-mono text-3xl font-bold text-text-primary tabular-nums">
          {percent !== null ? `${displayPct}%` : "Unverified"}
        </span>
        <Badge
          variant={
            band === "high"
              ? "accent"
              : band === "moderate"
                ? "warning"
                : "default"
          }
          size="sm"
        >
          {band}
        </Badge>
      </div>

      {/* Confidence Meter */}
      <div
        aria-hidden="true"
        className="h-2 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percent !== null ? displayPct : 12}%`,
            backgroundColor:
              percent === null
                ? "var(--text-muted)"
                : band === "high"
                  ? "var(--chart-series-3)"
                  : "var(--chart-series-4)",
          }}
        />
      </div>

      <p className="flex-1 text-xs leading-relaxed text-text-secondary">
        {percent !== null
          ? "Measures agreement and telemetry completeness behind the classification — a high-confidence Low risk differs from an Unverified result."
          : "Insufficient observable evidence to compute a calibrated confidence percentage."}
      </p>

      <p className="border-t border-border-subtle pt-2.5 font-mono text-[10px] text-text-muted">
        Calibrated separately from Risk Severity
      </p>
    </Card>
  );
}
