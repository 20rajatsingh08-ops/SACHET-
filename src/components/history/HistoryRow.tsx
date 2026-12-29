"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Lock, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HistoryRecord } from "@/lib/api/contracts";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Badge } from "@/components/ui";
import { TrustStatusBadge } from "@/components/scanners/shared";

const RISK_STYLE: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface HistoryRowProps {
  record: HistoryRecord;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onDelete: (record: HistoryRecord) => void;
}

export function HistoryRow({
  record,
  selected,
  onToggleSelect,
  onDelete,
}: HistoryRowProps) {
  const dateLabel = new Date(record.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 transition-colors",
        selected
          ? "border-border-cyan bg-cyan-softer/50"
          : "border-border-subtle bg-bg-elevated/85 hover:border-border-default"
      )}
    >
      <div className="flex items-start gap-3">
        {/* Accessible row checkbox */}
        <label className="mt-0.5 flex shrink-0 cursor-pointer items-center">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(record.id)}
            aria-label={`Select history entry ${record.id}`}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors",
              selected
                ? "border-cyan-300 bg-cyan-400 text-text-inverse"
                : "border-border-strong bg-surface-1 text-transparent hover:border-border-cyan"
            )}
          >
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
        </label>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" size="sm">
                {record.scanner.toUpperCase()}
              </Badge>
              <span
                className={cn(
                  "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                  RISK_STYLE[record.riskLevel]
                )}
              >
                Risk: {record.riskLevel}
              </span>
              <span className="confidence-pill inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider">
                {record.confidencePercent !== null
                  ? `Conf: ${record.confidencePercent}%`
                  : "Conf: Unverified"}
              </span>
              <TrustStatusBadge status={record.trustStatus} />
              {record.maskedTokens > 0 && (
                <Badge variant="purple" size="sm" icon={<Lock className="h-3 w-3" />}>
                  {record.maskedTokens} Masked
                </Badge>
              )}
            </div>

            <span className="font-mono text-[11px] text-text-muted">
              {dateLabel}
            </span>
          </div>

          <p className="mt-2 truncate font-mono text-xs text-text-primary">
            {record.targetPreview}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
            <span className="font-mono text-[10px] text-text-muted">
              ID: {record.id} · Report: {record.reportId}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onDelete(record)}
                aria-label={`Delete history record ${record.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger-300 transition-colors hover:text-danger-400 focus-ring rounded-sm cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>

              <Link
                href={`/reports/${record.reportId}`}
                className="inline-flex items-center gap-1 font-medium text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
              >
                Open Report
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
