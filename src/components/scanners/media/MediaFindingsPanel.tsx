import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  MediaArtifactCheck,
  MediaScanResult,
  ScannerRiskLevel,
} from "@/types/scanners";
import { Badge, Card } from "@/components/ui";
import { EvidenceDisclaimer, TrustStatusBadge } from "@/components/scanners/shared";

const RISK_CLASSES: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

function renderArtifactIcon(status: MediaArtifactCheck["status"]) {
  if (status === "flagged") {
    return <AlertTriangle className="h-4 w-4 text-warning-400" aria-hidden="true" />;
  }
  if (status === "normal") {
    return <CheckCircle2 className="h-4 w-4 text-success-400" aria-hidden="true" />;
  }
  return <HelpCircle className="h-4 w-4 text-text-muted" aria-hidden="true" />;
}

export interface MediaFindingsPanelProps {
  result: MediaScanResult;
}

export function MediaFindingsPanel({ result }: MediaFindingsPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Separate Risk, Confidence & Trust Status */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card variant="default" padding="sm">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Risk Classification
          </p>
          <span
            className={cn(
              "mt-2 inline-flex rounded-full border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider",
              RISK_CLASSES[result.riskLevel]
            )}
          >
            {result.riskLevel}
          </span>
          <p className="mt-2 text-xs text-text-secondary">{result.headline}</p>
        </Card>

        <Card variant="default" padding="sm">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Confidence Level
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-text-primary tabular-nums">
            {result.confidencePercent !== null
              ? `${result.confidencePercent}%`
              : "Unverified"}
          </p>
          <p className="mt-1 text-xs capitalize text-text-secondary">
            Band: {result.confidenceBand} · Synthetic prob:{" "}
            {result.syntheticProbability !== null
              ? `${result.syntheticProbability}%`
              : "N/A"}
          </p>
        </Card>

        <Card variant="default" padding="sm">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Trust &amp; Provenance
          </p>
          <div className="mt-2">
            <TrustStatusBadge status={result.trustStatus} />
          </div>
          <p className="mt-2 truncate font-mono text-[11px] text-text-muted">
            {result.fileName}
          </p>
        </Card>
      </div>

      {/* Artifact Checks Grid */}
      <Card variant="default" padding="md">
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <h3 className="text-sm font-semibold text-text-primary">
            Artifact &amp; Metadata Findings
          </h3>
          <Badge variant="purple" size="sm">
            {result.mediaKind.toUpperCase()}
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {result.artifacts.map((artifact) => (
            <div
              key={artifact.id}
              className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-elevated p-4"
            >
              <div className="flex items-center justify-between gap-2">
                {renderArtifactIcon(artifact.status)}
                <Badge
                  variant={
                    artifact.status === "flagged"
                      ? "warning"
                      : artifact.status === "normal"
                        ? "success"
                        : "default"
                  }
                  size="sm"
                >
                  {artifact.status}
                </Badge>
              </div>
              <h4 className="text-sm font-semibold text-text-primary">
                {artifact.label}
              </h4>
              <p className="text-xs leading-relaxed text-text-secondary">
                {artifact.detail}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Unknowns & Recommendations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card variant="default" padding="sm">
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-warning-400">
            Explicit Unknowns
          </p>
          <ul className="flex flex-col gap-1.5">
            {result.unknowns.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-border-warning/40 bg-warning-soft/30 px-3 py-2 text-xs text-text-secondary"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card variant="default" padding="sm">
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
            Recommended Verification Steps
          </p>
          <ul className="flex flex-col gap-1.5">
            {result.recommendations.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-xs text-text-secondary"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Mandatory single-model disclaimer */}
      <EvidenceDisclaimer
        title="Mandatory Authenticity Disclaimer"
        notes={result.limitations}
      />
    </div>
  );
}
