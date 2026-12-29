import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ScannerConfidenceBand,
  ScannerRiskLevel,
  TrustStatusKind,
} from "@/types/scanners";
import { Badge, Card } from "@/components/ui";
import { TrustStatusBadge } from "@/components/scanners/shared";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface CommsVerdictPanelProps {
  riskLevel: ScannerRiskLevel;
  confidencePercent: number | null;
  confidenceBand: ScannerConfidenceBand;
  trustStatus: TrustStatusKind;
  headline: string;
  summary: string;
  sanitizedPreview: string;
  maskedCount: number;
}

export function CommsVerdictPanel({
  riskLevel,
  confidencePercent,
  confidenceBand,
  trustStatus,
  headline,
  summary,
  sanitizedPreview,
  maskedCount,
}: CommsVerdictPanelProps) {
  return (
    <Card variant="glass" padding="md" className="flex flex-col gap-4 border-border-default">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider",
              RISK_STYLE[riskLevel]
            )}
          >
            Risk: {riskLevel}
          </span>
          <span
            className={cn(
              "inline-flex rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider",
              confidenceBand === "high"
                ? "confidence-pill-high"
                : "confidence-pill"
            )}
          >
            {confidencePercent !== null
              ? `Confidence: ${confidencePercent}% · ${confidenceBand}`
              : "Confidence: Unverified"}
          </span>
          <TrustStatusBadge status={trustStatus} />
        </div>
      </div>

      <div>
        <h3 className="text-base font-semibold text-text-primary">{headline}</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          {summary}
        </p>
      </div>

      <div className="rounded-xl border border-border-subtle bg-bg-void/90 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            <Lock className="h-3 w-3 text-cyan-400" aria-hidden="true" />
            Secret-Safe Masked Preview
          </span>
          {maskedCount > 0 && (
            <Badge variant="purple" size="sm">
              {maskedCount} {maskedCount === 1 ? "Token" : "Tokens"} Masked
            </Badge>
          )}
        </div>
        <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-text-secondary">
          {sanitizedPreview}
        </p>
      </div>
    </Card>
  );
}
