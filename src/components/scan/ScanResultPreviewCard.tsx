import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/data/dashboard";
import type { ScanResultPreview } from "@/data/scan";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";

const RISK_STYLE: Record<RiskLevel, string> = {
  Critical: "severity-critical",
  High: "severity-high",
  Medium: "severity-medium",
  Low: "severity-low",
  Unknown: "border-border-warning bg-warning-soft text-warning-400",
};

function renderRiskIcon(risk: RiskLevel) {
  if (risk === "Low") return <CheckCircle2 className="h-5 w-5 text-success-400" aria-hidden="true" />;
  if (risk === "Unknown") return <HelpCircle className="h-5 w-5 text-warning-400" aria-hidden="true" />;
  if (risk === "Medium") return <AlertTriangle className="h-5 w-5 text-warning-400" aria-hidden="true" />;
  return <ShieldAlert className="h-5 w-5 text-danger-400" aria-hidden="true" />;
}

export interface ScanResultPreviewCardProps {
  result: ScanResultPreview;
  onReset: () => void;
}

export function ScanResultPreviewCard({
  result,
  onReset,
}: ScanResultPreviewCardProps) {
  return (
    <Card
      variant="glass"
      padding="md"
      className="overflow-hidden border-border-default shadow-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none -mx-6 -mt-6 mb-5 h-px bg-gradient-brand opacity-80"
      />

      {/* Separate Risk Classification + Confidence Level Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider",
            RISK_STYLE[result.riskLevel]
          )}
        >
          Risk: {result.riskLevel}
        </span>

        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider",
            result.confidenceBand === "High"
              ? "confidence-pill-high"
              : "confidence-pill"
          )}
        >
          {result.confidencePercent !== null
            ? `Confidence: ${result.confidencePercent}% · ${result.confidenceBand}`
            : "Confidence: Unverified"}
        </span>

        <Badge variant="default" size="sm">
          {result.modality.toUpperCase()}
        </Badge>
      </div>

      {/* Headline & Summary */}
      <div className="mt-4 flex items-start gap-3">
        <span className="mt-0.5 shrink-0">{renderRiskIcon(result.riskLevel)}</span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-text-primary">
            {result.headline}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {result.summary}
          </p>
          <p className="mt-2 truncate font-mono text-[11px] text-text-muted">
            Target: {result.targetLabel}
          </p>
        </div>
      </div>

      {/* Top Indicators + Explicit Unknowns */}
      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border-subtle pt-4 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
            Top Indicators
          </h4>
          <ul className="flex flex-col gap-1.5">
            {result.indicators.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-xs text-text-secondary"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-warning-400">
            Explicit Unknowns
          </h4>
          <ul className="flex flex-col gap-1.5">
            {result.unknowns.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-border-warning/40 bg-warning-soft/35 px-3 py-2 text-xs text-text-secondary"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-2.5 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono text-[11px] text-text-muted">
          Simulated result preview · Full report view arrives in Part 3
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={onReset}
          >
            New Scan
          </Button>
          <ButtonLink
            href="/reports"
            variant="primary"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            View Full Report
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
