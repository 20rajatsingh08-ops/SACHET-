import { cn } from "@/lib/utils";
import type { ExtendedWebsiteResult } from "@/data/website-scanner";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Card } from "@/components/ui";
import { EvidenceDisclaimer, TrustStatusBadge } from "@/components/scanners/shared";
import { DomainChecksGrid } from "./DomainChecksGrid";
import { RedirectChainCard } from "./RedirectChainCard";
import { SaferAlternativeCard } from "./SaferAlternativeCard";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface WebsiteScanResultsProps {
  result: ExtendedWebsiteResult;
}

export function WebsiteScanResults({ result }: WebsiteScanResultsProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Separate Risk, Confidence & Unknown/Unverified Blocks */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card variant="default" padding="sm">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Risk Classification
          </p>
          <span
            className={cn(
              "mt-2 inline-flex rounded-full border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider",
              RISK_STYLE[result.riskLevel]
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
            Band: {result.confidenceBand}
          </p>
        </Card>

        <Card variant="default" padding="sm">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Trust &amp; Unknowns
          </p>
          <div className="mt-2">
            <TrustStatusBadge status={result.trustStatus} />
          </div>
          <p className="mt-2 text-xs text-text-secondary">
            {result.unknowns.length} explicit{" "}
            {result.unknowns.length === 1 ? "unknown" : "unknowns"} reported
          </p>
        </Card>
      </div>

      {/* DNS / Lookalike / TLS Checks + HTTPS Disclaimer */}
      <DomainChecksGrid result={result} />

      {/* Redirect Chain + Unknowns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RedirectChainCard hops={result.redirects} />

        <Card variant="default" padding="md">
          <h3 className="border-b border-border-subtle pb-3 text-sm font-semibold text-text-primary">
            Explicit Unknowns &amp; Recommendations
          </h3>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-warning-400">
                What Could Not Be Verified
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
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
                Recommended Actions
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
            </div>
          </div>
        </Card>
      </div>

      {/* Safer Alternative Link */}
      <SaferAlternativeCard
        url={result.saferAlternativeUrl}
        note={result.saferAlternativeNote}
      />

      <EvidenceDisclaimer notes={result.limitations} />
    </div>
  );
}
