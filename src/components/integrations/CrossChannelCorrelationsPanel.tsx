"use client";

import { GitMerge, RefreshCw } from "lucide-react";
import type { CorrelationsResponse } from "@/lib/api";
import { Badge, Button, Card, InlineAlert } from "@/components/ui";

export interface CrossChannelCorrelationsPanelProps {
  data: CorrelationsResponse | null;
  loading?: boolean;
  onRefresh: () => void;
}

export function CrossChannelCorrelationsPanel({
  data,
  loading = false,
  onRefresh,
}: CrossChannelCorrelationsPanelProps) {
  const hasMatches = (data?.shared_indicators.length ?? 0) > 0;

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
            <GitMerge className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                Cross-Channel Correlations (AG-08)
              </h2>
              <Badge variant={hasMatches ? "warning" : "default"} size="sm" dot>
                Possible Relationship (Not Confirmed Campaign)
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              Highlights repeating domains, senders, and masked callback numbers
              across your own consented connector scans.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={loading}
          onClick={onRefresh}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Refresh
        </Button>
      </div>

      {!data || !hasMatches ? (
        <InlineAlert severity="info" title="No Cross-Channel Overlap Yet">
          {data?.summary ??
            "Submit items across two or more connectors (e.g. SMS + Instagram or Email + Telegram) to inspect possible indicator overlap."}
        </InlineAlert>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan" size="sm">
              Confidence:{" "}
              {data.relationship_confidence !== null
                ? `${data.relationship_confidence}% (${data.confidence_band})`
                : data.confidence_band}
            </Badge>
            {data.matched_platforms.map((plat) => (
              <Badge key={plat} variant="purple" size="sm">
                {plat}
              </Badge>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {data.shared_indicators.map((ind) => (
              <div
                key={`${ind.type}-${ind.value_hash}`}
                className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-bg-surface p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-text-primary">
                    {ind.type}: {ind.masked_preview}
                  </span>
                  <Badge variant="default" size="sm">
                    {ind.occurrence_count}x
                  </Badge>
                </div>
                <span className="text-[11px] text-text-secondary">
                  Platforms: {ind.platforms.join(", ")}
                </span>
                <span className="font-mono text-[10px] text-text-muted">
                  Hash: {ind.value_hash}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-text-muted">
            {data.limitations.join(" ")}
          </p>
        </div>
      )}
    </Card>
  );
}
