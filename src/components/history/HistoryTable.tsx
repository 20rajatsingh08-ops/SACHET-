"use client";

import { Check, History, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HistoryRecord } from "@/lib/api/contracts";
import { Button, Card } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { HistoryRow } from "./HistoryRow";

export interface HistoryTableProps {
  records: HistoryRecord[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onDeleteSingle: (record: HistoryRecord) => void;
  onDeleteSelected: () => void;
  onResetFilters?: () => void;
}

export function HistoryTable({
  records,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onDeleteSingle,
  onDeleteSelected,
  onResetFilters,
}: HistoryTableProps) {
  const allSelected =
    records.length > 0 && records.every((r) => selectedIds.has(r.id));
  const selectedCount = records.filter((r) => selectedIds.has(r.id)).length;

  return (
    <Card variant="default" padding="none" className="overflow-hidden">
      {/* Table Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
        <div className="flex items-center gap-3">
          {records.length > 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary select-none">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors",
                  allSelected
                    ? "border-cyan-300 bg-cyan-400 text-text-inverse"
                    : "border-border-strong bg-surface-1 text-transparent"
                )}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
              Select All ({records.length})
            </label>
          )}
        </div>

        {selectedCount > 0 && (
          <Button
            type="button"
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={onDeleteSelected}
          >
            Delete Selected ({selectedCount})
          </Button>
        )}
      </div>

      {/* Rows */}
      <div className="p-4">
        {records.length === 0 ? (
          <EmptyState
            icon={<History className="h-5 w-5 text-cyan-300" aria-hidden="true" />}
            title="No matching scan history entries"
            description="Adjust your filters or run a new Check Anything scan to populate your history archive."
            action={
              onResetFilters && (
                <Button variant="secondary" size="sm" onClick={onResetFilters}>
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {records.map((record) => (
              <HistoryRow
                key={record.id}
                record={record}
                selected={selectedIds.has(record.id)}
                onToggleSelect={onToggleSelect}
                onDelete={onDeleteSingle}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
