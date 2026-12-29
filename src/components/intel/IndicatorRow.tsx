import { Clock, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ThreatIndicatorRecord } from "@/data/threat-intel";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Badge } from "@/components/ui";

const RISK_CLASSES: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface IndicatorRowProps {
  record: ThreatIndicatorRecord;
}

export function IndicatorRow({ record }: IndicatorRowProps) {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated p-4 transition-colors hover:border-border-default">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default" size="sm">
            {record.kind.toUpperCase()}
          </Badge>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
              RISK_CLASSES[record.riskLevel]
            )}
          >
            Risk: {record.riskLevel}
          </span>
          <span className="confidence-pill inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider">
            Conf: {record.confidencePercent}%
          </span>
          {record.stale && (
            <Badge variant="warning" size="sm" icon={<Clock className="h-3 w-3" />}>
              Stale
            </Badge>
          )}
        </div>

        <span className="font-mono text-[11px] text-text-muted">
          {record.freshness}
        </span>
      </div>

      <p className="break-all font-mono text-xs font-semibold text-text-primary">
        {record.indicator}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          {record.classification}
        </span>
        <span className="font-mono text-[10px] text-text-muted">
          {record.source} · Reliability {record.reliability}
        </span>
      </div>
    </div>
  );
}
