import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOCK_REPORTS } from "@/data/reports";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Badge, Card } from "@/components/ui";
import { TrustStatusBadge } from "@/components/scanners/shared";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export function ReportsIndexView() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="cyan" size="sm" dot>
          Security Reports · Evidence Archive
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Detailed Reports
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Open any scan report to inspect separated Risk, Confidence, and Unknown
          panels, supporting citations, agent execution traces, and secret-safe exports.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {MOCK_REPORTS.map((report) => (
          <Link
            key={report.id}
            href={`/reports/${report.id}`}
            className="group block rounded-xl focus-ring"
          >
            <Card
              variant="default"
              padding="md"
              className="flex flex-col gap-3 transition-colors group-hover:border-border-cyan"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default" size="sm">
                    {report.scanner.toUpperCase()}
                  </Badge>
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                      RISK_STYLE[report.riskLevel]
                    )}
                  >
                    Risk: {report.riskLevel}
                  </span>
                  <span className="confidence-pill inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider">
                    {report.confidencePercent !== null
                      ? `Conf: ${report.confidencePercent}%`
                      : "Conf: Unverified"}
                  </span>
                  <TrustStatusBadge status={report.trustStatus} />
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
                  Open Report
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold text-text-primary group-hover:text-cyan-300">
                  {report.title}
                </h2>
                <p className="mt-1 truncate font-mono text-xs text-text-muted">
                  {report.id} · {report.targetPreview}
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
