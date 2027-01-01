"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ApiError,
  apiRequest,
  validateHistoryResponse,
  type HistoryListResponse,
  type HistoryRecord,
} from "@/lib/api";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Badge, ButtonLink, Card, SkeletonBlock } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ErrorBanner } from "@/components/system";
import { TrustStatusBadge } from "@/components/scanners/shared";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export function ReportsIndexView() {
  const [items, setItems] = React.useState<HistoryRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);

  const loadReports = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Backend mounts list at GET /api/v1/history (no GET /api/v1/reports list route);
      // individual report details live at GET /api/v1/reports/{reportId}.
      const response = await apiRequest<HistoryListResponse>("/history", {
        validator: validateHistoryResponse,
      });
      setItems(Array.isArray(response.data?.items) ? response.data.items : []);
    } catch (err) {
      setItems([]);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Unable to load live security reports from backend.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadReports();
  }, [loadReports]);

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

      {error && <ErrorBanner error={error} onRetry={loadReports} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-4" role="status" aria-label="Loading reports">
          <SkeletonBlock variant="card" className="h-28" />
          <SkeletonBlock variant="card" className="h-28" />
          <SkeletonBlock variant="card" className="h-28" />
        </div>
      ) : items.length === 0 && !error ? (
        <Card variant="default" padding="lg">
          <EmptyState
            icon={<FileText className="h-5 w-5 text-cyan-300" aria-hidden="true" />}
            title="No reports yet"
            description="No scans yet — run a security check to see real reports and evidence traces here."
            action={
              <ButtonLink href="/scan" variant="primary" size="sm">
                Run a Security Check
              </ButtonLink>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => {
            const reportId = item.reportId || item.id;
            return (
              <Link
                key={item.id}
                href={`/reports/${encodeURIComponent(reportId)}`}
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
                        {item.scanner.toUpperCase()}
                      </Badge>
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                          RISK_STYLE[item.riskLevel]
                        )}
                      >
                        Risk: {item.riskLevel}
                      </span>
                      <span className="confidence-pill inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider">
                        {item.confidencePercent !== null
                          ? `Conf: ${item.confidencePercent}%`
                          : "Conf: Unverified"}
                      </span>
                      <TrustStatusBadge status={item.trustStatus} />
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
                      Open Report
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <div>
                    <h2 className="truncate text-base font-semibold text-text-primary group-hover:text-cyan-300">
                      {item.targetPreview}
                    </h2>
                    <p className="mt-1 truncate font-mono text-xs text-text-muted">
                      {reportId} · {item.createdAt}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
