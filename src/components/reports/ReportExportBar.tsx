"use client";

import * as React from "react";
import { Download, Trash2 } from "lucide-react";
import type { ReportDetailResponse } from "@/lib/api/contracts";
import {
  buildSafeReportMarkdown,
  sanitizeReportForExport,
} from "@/data/reports";
import { sanitizeForExport } from "@/lib/redaction-guard";
import { Button } from "@/components/ui";
import { CopyTriggerButton } from "@/components/privacy/CopyTriggerButton";
import {
  ApiStatusPill,
  ConfirmDeleteModal,
  ExportMenu,
} from "@/components/system";

export interface ReportExportBarProps {
  report: ReportDetailResponse;
  isMocked: boolean;
  onDelete: () => Promise<void>;
}

export function ReportExportBar({
  report,
  isMocked,
  onDelete,
}: ReportExportBarProps) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const safeJson = React.useMemo(
    () => sanitizeReportForExport(report),
    [report]
  );

  const safeMarkdown = React.useMemo(
    () => buildSafeReportMarkdown(report),
    [report]
  );

  // Sanitized Executive Brief strips internal debug trace metadata & passes sanitizeForExport().
  const safeExecutiveBrief = React.useMemo(() => {
    const lines = [
      `# SACHET — Sanitized Executive Brief`,
      `Title: ${report.title}`,
      `Scanner: ${report.scanner.toUpperCase()} | Risk: ${report.riskLevel.toUpperCase()} | Confidence: ${
        report.confidencePercent !== null
          ? `${report.confidencePercent}% (${report.confidenceBand})`
          : "Unverified"
      }`,
      `Target (masked): ${report.targetPreview}`,
      "",
      "## Summary",
      report.executiveSummary,
      "",
      "## Recommended Actions",
      ...report.recommendations.map((r) => `- ${r}`),
      "",
      "## Unknowns & Limitations",
      ...report.unknowns.map((u) => `- [UNKNOWN] ${u}`),
      ...report.limitations.map((l) => `- [LIMITATION] ${l}`),
    ];
    return sanitizeForExport(lines.join("\n"));
  }, [report]);

  const handleDownloadBrief = () => {
    const blob = new Blob([safeExecutiveBrief], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cyberguard-${report.id}-executive-brief.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <ApiStatusPill status={isMocked ? "mock" : "online"} />

        <CopyTriggerButton
          text={safeExecutiveBrief}
          label="Copy Executive Brief"
          variant="secondary"
        />

        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={handleDownloadBrief}
        >
          Download Brief
        </Button>

        <ExportMenu
          baseFilename={`cyberguard-${report.id}`}
          jsonData={safeJson}
          markdownContent={safeMarkdown}
          label="Export"
        />

        <Button
          type="button"
          variant="danger"
          size="sm"
          leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setConfirmOpen(true)}
        >
          Delete Report
        </Button>
      </div>

      <ConfirmDeleteModal
        open={confirmOpen}
        title="Delete security report?"
        description="This removes the report snapshot from your mock history view. This action cannot be undone."
        itemLabel={`${report.id} · ${report.title}`}
        confirmLabel="Delete Report"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
