import Link from "next/link";
import { ArrowUpRight, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RecentScanRecord, RiskLevel } from "@/data/dashboard";
import { Badge } from "@/components/ui/Badge";

const RISK_CLASSES: Record<RiskLevel, string> = {
  Critical: "severity-critical",
  High: "severity-high",
  Medium: "severity-medium",
  Low: "severity-low",
  Unknown: "border-border-warning bg-warning-soft text-warning-400",
};

export interface ScanRowProps {
  scan: RecentScanRecord;
}

export function ScanRow({ scan }: ScanRowProps) {
  const isUnknown = scan.riskLevel === "Unknown" || scan.confidencePercent === null;

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated/80 px-4 py-3.5 transition-colors hover:border-border-default">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="default" size="sm">
            {scan.inputType}
          </Badge>
          <span className="font-mono text-[11px] text-text-muted">
            {scan.scannedAt}
          </span>
        </div>

        <Link
          href="/scan"
          className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
        >
          Inspect
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <p className="truncate font-mono text-xs font-medium text-text-primary">
        {scan.target}
      </p>

      {/* Separate Risk Level & Confidence badges (never collapsed into one score) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
              RISK_CLASSES[scan.riskLevel]
            )}
          >
            {isUnknown && (
              <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            Risk: {scan.riskLevel}
          </span>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
              scan.confidenceBand === "High"
                ? "confidence-pill-high"
                : "confidence-pill"
            )}
          >
            {scan.confidencePercent !== null
              ? `Confidence: ${scan.confidencePercent}% · ${scan.confidenceBand}`
              : "Confidence: Unverified"}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-text-muted">{scan.verdictNote}</p>
    </div>
  );
}
