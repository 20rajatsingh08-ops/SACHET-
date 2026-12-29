import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Card } from "@/components/ui";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

function renderRiskIcon(level: ScannerRiskLevel) {
  if (level === "low") return <CheckCircle2 className="h-5 w-5 text-success-400" aria-hidden="true" />;
  if (level === "unknown") return <HelpCircle className="h-5 w-5 text-warning-400" aria-hidden="true" />;
  if (level === "medium") return <AlertTriangle className="h-5 w-5 text-warning-400" aria-hidden="true" />;
  return <ShieldAlert className="h-5 w-5 text-danger-400" aria-hidden="true" />;
}

export interface RiskLevelPanelProps {
  riskLevel: ScannerRiskLevel;
  headline: string;
  summary: string;
}

export function RiskLevelPanel({
  riskLevel,
  headline,
  summary,
}: RiskLevelPanelProps) {
  return (
    <Card variant="default" padding="md" className="report-panel flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
          Risk Classification
        </span>
        {renderRiskIcon(riskLevel)}
      </div>

      <div>
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider",
            RISK_STYLE[riskLevel]
          )}
        >
          {riskLevel} Risk
        </span>
      </div>

      <h3 className="text-sm font-semibold text-text-primary">{headline}</h3>
      <p className="flex-1 text-xs leading-relaxed text-text-secondary">
        {summary}
      </p>

      <p className="border-t border-border-subtle pt-2.5 font-mono text-[10px] text-text-muted">
        Reported separately from Confidence Level
      </p>
    </Card>
  );
}
