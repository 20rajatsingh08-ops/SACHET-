"use client";

import { RotateCcw, Search } from "lucide-react";
import type { ScannerKind, ScannerRiskLevel } from "@/types/scanners";
import { Button, Card, Chip, Input } from "@/components/ui";

export type HistorySortKey = "newest" | "oldest" | "risk";

export interface HistoryFiltersBarProps {
  query: string;
  scanner: "all" | ScannerKind;
  risk: "all" | ScannerRiskLevel;
  sort: HistorySortKey;
  onQueryChange: (val: string) => void;
  onScannerChange: (val: "all" | ScannerKind) => void;
  onRiskChange: (val: "all" | ScannerRiskLevel) => void;
  onSortChange: (val: HistorySortKey) => void;
  onReset: () => void;
}

const SCANNER_OPTIONS: { id: "all" | ScannerKind; label: string }[] = [
  { id: "all", label: "All Modalities" },
  { id: "website", label: "Website" },
  { id: "email", label: "Email" },
  { id: "message", label: "Message" },
  { id: "media", label: "Media" },
];

const RISK_OPTIONS: { id: "all" | ScannerRiskLevel; label: string }[] = [
  { id: "all", label: "All Risks" },
  { id: "critical", label: "Critical" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
  { id: "unknown", label: "Unknown" },
];

export function HistoryFiltersBar({
  query,
  scanner,
  risk,
  sort,
  onQueryChange,
  onScannerChange,
  onRiskChange,
  onSortChange,
  onReset,
}: HistoryFiltersBarProps) {
  const hasFilters = Boolean(query || scanner !== "all" || risk !== "all");

  return (
    <Card variant="glass" padding="md" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          aria-label="Search scan history"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search masked target preview or report ID..."
          leftIcon={<Search className="h-4 w-4" />}
          wrapperClassName="flex-1 lg:max-w-md"
        />

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="history-sort-select"
            className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted"
          >
            Sort:
          </label>
          <select
            id="history-sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as HistorySortKey)}
            className="h-9 rounded-lg border border-border-default bg-surface-1 px-3 text-xs font-medium text-text-primary focus-ring cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="risk">Highest Risk</option>
          </select>

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={onReset}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-3">
        <div role="group" aria-label="Filter by scanner modality" className="flex flex-wrap gap-1.5">
          {SCANNER_OPTIONS.map((opt) => (
            <Chip
              key={opt.id}
              active={scanner === opt.id}
              size="sm"
              onClick={() => onScannerChange(opt.id)}
            >
              {opt.label}
            </Chip>
          ))}
        </div>

        <div role="group" aria-label="Filter by risk level" className="flex flex-wrap gap-1.5">
          {RISK_OPTIONS.map((opt) => (
            <Chip
              key={opt.id}
              active={risk === opt.id}
              size="sm"
              onClick={() => onRiskChange(opt.id)}
            >
              {opt.label}
            </Chip>
          ))}
        </div>
      </div>
    </Card>
  );
}
