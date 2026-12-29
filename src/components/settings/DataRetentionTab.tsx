"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { INITIAL_HISTORY_ITEMS } from "@/data/history";
import { purgeClientHistoryCache } from "@/lib/storage-cleanup";
import { Badge, Button, Card, Chip } from "@/components/ui";
import { ConfirmDeleteModal, ErrorBanner, ExportMenu } from "@/components/system";

const RETENTION_WINDOWS = [
  { id: "0d", label: "Zero Retention" },
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "90d", label: "90 Days" },
];

export function DataRetentionTab() {
  const [windowKey, setWindowKey] = React.useState("30d");
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [purging, setPurging] = React.useState(false);
  const [purged, setPurged] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const handlePurge = async () => {
    setPurging(true);
    setError(null);
    try {
      await apiRequest<{ purged: boolean }>("/history", {
        method: "DELETE",
        mockLatencyMs: 220,
        mockResolver: () => ({ purged: true }),
      });
      purgeClientHistoryCache();
      setPurged(true);
      setConfirmOpen(false);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Failed to purge history. Local cache was kept intact.",
              retryable: true,
            })
      );
      setConfirmOpen(false);
    } finally {
      setPurging(false);
    }
  };

  const exportMarkdown = [
    "# SACHET — Workspace Export",
    "",
    `- **Retention Window:** ${windowKey}`,
    `- **Records (Masked Previews Only):** ${purged ? 0 : INITIAL_HISTORY_ITEMS.length}`,
    "",
    "All exported previews are masked and contain zero raw credentials.",
  ].join("\n");

  return (
    <>
      <Card variant="default" padding="md" className="flex flex-col gap-6">
        <div className="border-b border-border-subtle pb-4">
          <h2 className="text-base font-semibold text-text-primary">
            Data Retention &amp; Deletion
          </h2>
          <p className="text-xs text-text-muted">
            Control how long masked scan history stays available, export data, or purge records.
          </p>
        </div>

        {error && (
          <ErrorBanner
            error={error}
            onRetry={handlePurge}
            onDismiss={() => setError(null)}
          />
        )}

        <div>
          <p className="mb-2.5 text-xs font-semibold text-text-primary">
            Scan History Retention Window
          </p>
          <div className="flex flex-wrap gap-2">
            {RETENTION_WINDOWS.map((opt) => (
              <Chip
                key={opt.id}
                active={windowKey === opt.id}
                size="sm"
                onClick={() => setWindowKey(opt.id)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-text-primary">
              Export My Data
            </p>
            <p className="text-xs text-text-secondary">
              Download secret-safe masked history summaries as JSON or Markdown.
            </p>
          </div>
          <ExportMenu
            baseFilename="cyberguard-workspace-export"
            jsonData={{
              retentionWindow: windowKey,
              records: purged ? [] : INITIAL_HISTORY_ITEMS,
            }}
            markdownContent={exportMarkdown}
            label="Export Data"
          />
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border-danger/45 bg-danger-soft/25 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-text-primary">
                Purge Scan History
              </p>
              {purged && (
                <Badge variant="success" size="sm">
                  Purged
                </Badge>
              )}
            </div>
            <p className="text-xs text-text-secondary">
              Permanently clears all local mock scan history entries from this session.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => setConfirmOpen(true)}
          >
            Purge History
          </Button>
        </div>
      </Card>

      <ConfirmDeleteModal
        open={confirmOpen}
        title="Purge all scan history?"
        description="This permanently removes all stored mock scan records from your session preview. This cannot be undone."
        confirmLabel="Purge All Records"
        isLoading={purging}
        onConfirm={handlePurge}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
