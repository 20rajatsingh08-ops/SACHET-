"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileWarning } from "lucide-react";
import {
  ApiError,
  apiRequest,
  validateReportDetailResponse,
  type ReportDetailResponse,
} from "@/lib/api";
import { findMockReportById } from "@/data/reports";
import { readDeletedIds, recordDeletedIds } from "@/lib/storage-cleanup";
import { Badge, ButtonLink, Card, SkeletonBlock } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ErrorBanner } from "@/components/system";
import { AgentTraceCard } from "./AgentTraceCard";
import { CitationsAccordion } from "./CitationsAccordion";
import { ConfidencePanel } from "./ConfidencePanel";
import { GroundedEvidenceInspector } from "./GroundedEvidenceInspector";
import { RedactionDiffView } from "./RedactionDiffView";
import { ReportExportBar } from "./ReportExportBar";
import { RiskLevelPanel } from "./RiskLevelPanel";
import { UnknownEvidencePanel } from "./UnknownEvidencePanel";
import { WebsiteAlternativeCard } from "@/components/recommendations";

export interface ReportDetailViewProps {
  reportId: string;
}

export function ReportDetailView({ reportId }: ReportDetailViewProps) {
  const router = useRouter();
  const [report, setReport] = React.useState<ReportDetailResponse | null>(null);
  const [isMocked, setIsMocked] = React.useState(true);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const loadReport = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const response = await apiRequest<ReportDetailResponse>(
        `/reports/${encodeURIComponent(reportId)}`,
        {
          validator: validateReportDetailResponse,
          mockLatencyMs: 260,
          mockResolver: () => {
            if (readDeletedIds().has(reportId)) {
              throw new ApiError({
                code: "HTTP_ERROR",
                status: 404,
                message: `Report "${reportId}" was deleted.`,
                retryable: false,
              });
            }
            const found = findMockReportById(reportId);
            if (!found) {
              throw new ApiError({
                code: "HTTP_ERROR",
                status: 404,
                message: `Report "${reportId}" was not found.`,
                retryable: false,
              });
            }
            return found;
          },
        }
      );
      setReport(response.data);
      setIsMocked(response.mocked);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(
          err instanceof ApiError
            ? err
            : new ApiError({
                code: "UNKNOWN",
                message: "Unable to load security report.",
                retryable: true,
              })
        );
      }
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  React.useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleDelete = async () => {
    try {
      await apiRequest<{ deleted: boolean }>(
        `/reports/${encodeURIComponent(reportId)}`,
        {
          method: "DELETE",
          mockLatencyMs: 240,
          mockResolver: () => ({ deleted: true }),
        }
      );
      recordDeletedIds([reportId]);
      router.push("/history");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Failed to delete report. Local state was preserved.",
              retryable: true,
            })
      );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-5" role="status" aria-label="Loading report">
        <SkeletonBlock className="h-9 w-full max-w-xs" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SkeletonBlock variant="card" className="h-44" />
          <SkeletonBlock variant="card" className="h-44" />
          <SkeletonBlock variant="card" className="h-44" />
        </div>
        <SkeletonBlock variant="card" className="h-64" />
      </div>
    );
  }

  if (notFound) {
    return (
      <Card variant="default" padding="lg">
        <EmptyState
          icon={<FileWarning className="h-5 w-5 text-warning-400" aria-hidden="true" />}
          title={`Report "${reportId}" not found`}
          description="This report may have been deleted or the ID does not exist in the preview fixture dataset."
          action={
            <>
              <ButtonLink href="/reports" variant="primary" size="sm">
                Browse Sample Reports
              </ButtonLink>
              <ButtonLink href="/history" variant="secondary" size="sm">
                Go to History
              </ButtonLink>
            </>
          }
        />
      </Card>
    );
  }

  if (error || !report) {
    return (
      <div className="flex flex-col gap-4">
        <ErrorBanner error={error} onRetry={loadReport} />
        <ButtonLink href="/history" variant="secondary" size="sm" className="w-fit">
          Back to History
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Export / Delete Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <ButtonLink
            href="/reports"
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
            className="mb-2 -ml-3 print:hidden"
          >
            All Reports
          </ButtonLink>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan" size="sm">
              {report.scanner.toUpperCase()}
            </Badge>
            <span className="font-mono text-[11px] text-text-muted">
              ID: {report.id}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {report.title}
          </h1>
          <p className="mt-1 truncate font-mono text-xs text-text-muted">
            Target (masked): {report.targetPreview}
          </p>
        </div>

        <ReportExportBar
          report={report}
          isMocked={isMocked}
          onDelete={handleDelete}
        />
      </div>

      {/* Three Separated Verdict Pillars: Risk | Confidence | Unknowns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RiskLevelPanel
          riskLevel={report.riskLevel}
          headline={report.title}
          summary={report.executiveSummary}
        />
        <ConfidencePanel
          percent={report.confidencePercent}
          band={report.confidenceBand}
        />
        <UnknownEvidencePanel
          trustStatus={report.trustStatus}
          unknowns={report.unknowns}
        />
      </div>

      {/* Redaction Diff & Grounded Evidence Inspector */}
      <RedactionDiffView targetPreview={report.targetPreview} />

      <GroundedEvidenceInspector
        recommendations={report.recommendations}
        evidence={report.evidence}
        unknowns={report.unknowns}
        createdAt={report.createdAt}
      />

      {/* Supporting Citations Accordion */}
      <CitationsAccordion
        evidence={report.evidence}
        limitations={report.limitations}
        createdAt={report.createdAt}
      />

      {/* Recommendations + Agent Trace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <Card variant="default" padding="md" className="h-full">
            <h2 className="border-b border-border-subtle pb-3 text-base font-semibold text-text-primary">
              Recommended Actions
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {report.recommendations.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated p-3 text-xs leading-relaxed text-text-secondary"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-success-400"
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="xl:col-span-7">
          <AgentTraceCard trace={report.agentTrace} />
        </div>
      </div>

      {/* Safer Official Alternatives (Agent 10) */}
      {report.saferAlternatives && report.saferAlternatives.length > 0 ? (
        <section aria-labelledby="safer-alternatives-heading" className="flex flex-col gap-3">
          <h2
            id="safer-alternatives-heading"
            className="text-base font-semibold text-text-primary"
          >
            Safer Official Alternatives
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {report.saferAlternatives.map((alt) => (
              <WebsiteAlternativeCard
                key={`${alt.name}-${alt.officialUrl}`}
                alternative={alt}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
