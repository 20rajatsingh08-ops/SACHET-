"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import {
  ApiError,
  apiRequest,
  validateHistoryResponse,
  type HistoryListResponse,
  type HistoryRecord,
} from "@/lib/api";
import { HISTORY_RISK_TREND } from "@/data/history";
import {
  markHistoryPurged,
  recordDeletedIds,
} from "@/lib/storage-cleanup";
import type { ScannerKind, ScannerRiskLevel } from "@/types/scanners";
import { Badge, Button, SkeletonBlock } from "@/components/ui";
import {
  ApiStatusPill,
  ConfirmDeleteModal,
  ErrorBanner,
} from "@/components/system";
import { RiskTrendChart, SeverityBreakdownChart } from "./charts";
import { HistoryFiltersBar, type HistorySortKey } from "./HistoryFiltersBar";
import { HistoryTable } from "./HistoryTable";

const RISK_WEIGHT: Record<ScannerRiskLevel, number> = {
  critical: 5,
  high: 4,
  medium: 3,
  unknown: 2,
  low: 1,
};

export function HistoryView() {
  const [records, setRecords] = React.useState<HistoryRecord[]>([]);
  const [retentionPolicy, setRetentionPolicy] = React.useState("");
  const [isMocked, setIsMocked] = React.useState(true);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);

  const [query, setQuery] = React.useState("");
  const [scanner, setScanner] = React.useState<"all" | ScannerKind>("all");
  const [risk, setRisk] = React.useState<"all" | ScannerRiskLevel>("all");
  const [sort, setSort] = React.useState<HistorySortKey>("newest");

  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = React.useState<{
    ids: string[];
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadHistory = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiRequest<HistoryListResponse>("/history", {
        validator: validateHistoryResponse,
      });
      setRecords(response.data.items);
      setRetentionPolicy(response.data.retentionPolicy);
      setIsMocked(response.mocked);
      setSelectedIds(new Set());
    } catch (err) {
      setRecords([]);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Unable to load scan history.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredRecords = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = records.filter((rec) => {
      const sMatch = scanner === "all" || rec.scanner === scanner;
      const rMatch = risk === "all" || rec.riskLevel === risk;
      const qMatch =
        !q ||
        rec.targetPreview.toLowerCase().includes(q) ||
        rec.reportId.toLowerCase().includes(q) ||
        rec.id.toLowerCase().includes(q);
      return sMatch && rMatch && qMatch;
    });

    return [...list].sort((a, b) => {
      if (sort === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sort === "risk") {
        return RISK_WEIGHT[b.riskLevel] - RISK_WEIGHT[a.riskLevel];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [records, query, scanner, risk, sort]);

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allVisibleSelected =
      filteredRecords.length > 0 &&
      filteredRecords.every((r) => selectedIds.has(r.id));
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRecords.map((r) => r.id)));
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);

    const outcomes = await Promise.allSettled(
      pendingDelete.ids.map((id) =>
        apiRequest<{ deleted: boolean }>(`/history/${encodeURIComponent(id)}`, {
          method: "DELETE",
          mockLatencyMs: 140,
          mockResolver: () => ({ deleted: true }),
        }).then(() => id)
      )
    );

    const deletedIds: string[] = [];
    let failedCount = 0;
    for (const outcome of outcomes) {
      if (outcome.status === "fulfilled") {
        deletedIds.push(outcome.value);
      } else {
        failedCount += 1;
      }
    }

    if (deletedIds.length > 0) {
      recordDeletedIds(deletedIds);
      const removeSet = new Set(deletedIds);
      setRecords((prev) => prev.filter((r) => !removeSet.has(r.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        removeSet.forEach((id) => next.delete(id));
        return next;
      });
    }

    if (failedCount > 0) {
      setError(
        new ApiError({
          code: "HTTP_ERROR",
          message: `Deleted ${deletedIds.length} record(s), but ${failedCount} failed and remain in view.`,
          retryable: true,
        })
      );
    }

    setDeleting(false);
    setPendingDelete(null);
  };

  const resetFilters = () => {
    setQuery("");
    setScanner("all");
    setRisk("all");
    setSort("newest");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan" size="sm" dot>
              Security History · Recharts Telemetry
            </Badge>
            <ApiStatusPill status={isMocked ? "mock" : "online"} />
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Scan History
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {retentionPolicy ||
              "Review past masked scan previews, analyze trends, and manage retention."}
          </p>
        </div>

        {records.length === 0 && !loading && !error && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              markHistoryPurged(false);
              void loadHistory();
            }}
          >
            Restore Mock History
          </Button>
        )}
      </div>

      {error && <ErrorBanner error={error} onRetry={loadHistory} />}

      {loading ? (
        <div className="flex flex-col gap-5" role="status" aria-label="Loading history">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <SkeletonBlock variant="card" className="h-72" />
            <SkeletonBlock variant="card" className="h-72" />
          </div>
          <SkeletonBlock variant="card" className="h-80" />
        </div>
      ) : (
        <>
          {/* Recharts Analytics Row */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <RiskTrendChart data={HISTORY_RISK_TREND} />
            <SeverityBreakdownChart records={filteredRecords} />
          </div>

          <HistoryFiltersBar
            query={query}
            scanner={scanner}
            risk={risk}
            sort={sort}
            onQueryChange={setQuery}
            onScannerChange={setScanner}
            onRiskChange={setRisk}
            onSortChange={setSort}
            onReset={resetFilters}
          />

          <HistoryTable
            records={filteredRecords}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onDeleteSingle={(record) =>
              setPendingDelete({
                ids: [record.id],
                label: `${record.id} · ${record.targetPreview}`,
              })
            }
            onDeleteSelected={() => {
              const ids = filteredRecords
                .filter((r) => selectedIds.has(r.id))
                .map((r) => r.id);
              setPendingDelete({
                ids,
                label: `${ids.length} selected history entries`,
              });
            }}
            onResetFilters={resetFilters}
          />
        </>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title={
          pendingDelete && pendingDelete.ids.length > 1
            ? `Delete ${pendingDelete.ids.length} history entries?`
            : "Delete history entry?"
        }
        description="Selected scan previews will be removed from this history archive. This action cannot be undone."
        itemLabel={pendingDelete?.label}
        confirmLabel={
          pendingDelete && pendingDelete.ids.length > 1
            ? "Delete Selected"
            : "Delete Entry"
        }
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
