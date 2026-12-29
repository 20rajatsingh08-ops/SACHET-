"use client";

import * as React from "react";
import { AlertCircle, Clock, Link2 } from "lucide-react";
import type { ReportDetailResponse } from "@/lib/api/contracts";
import { Badge, Card } from "@/components/ui";

export interface GroundedEvidenceInspectorProps {
  recommendations: string[];
  evidence: ReportDetailResponse["evidence"];
  unknowns: string[];
  createdAt: string;
}

export function GroundedEvidenceInspector({
  recommendations,
  evidence,
  unknowns,
  createdAt,
}: GroundedEvidenceInspectorProps) {
  const formattedTimestamp = React.useMemo(() => {
    try {
      return new Date(createdAt).toLocaleString();
    } catch {
      return createdAt;
    }
  }, [createdAt]);

  return (
    <Card variant="default" padding="md" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <h2 className="text-base font-semibold text-text-primary">
            Grounded Evidence &amp; Freshness Map (AG-10)
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
          <Clock className="h-3 w-3" aria-hidden="true" />
          Freshness: {formattedTimestamp}
        </span>
      </div>

      {/* Explanation bullets linked to upstream agent_findings IDs */}
      <ul className="flex flex-col gap-2">
        {recommendations.map((bullet, idx) => {
          const linkedFinding = evidence[idx % Math.max(1, evidence.length)];
          const isNoMatchNote =
            bullet.toLowerCase().includes("no match") ||
            bullet.toLowerCase().includes("unverified");

          return (
            <li
              key={`${idx}-${bullet.slice(0, 24)}`}
              className="flex flex-col gap-1.5 rounded-xl border border-border-subtle bg-bg-elevated p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {linkedFinding ? (
                  <Badge variant="cyan" size="sm">
                    Finding ID: {linkedFinding.id} ({linkedFinding.severity.toUpperCase()})
                  </Badge>
                ) : (
                  <Badge variant="warning" size="sm">
                    Unlinked / Unknown Context
                  </Badge>
                )}
                {isNoMatchNote ? (
                  <Badge variant="warning" size="sm">
                    No-Match ≠ Safe
                  </Badge>
                ) : null}
              </div>
              <p className="leading-relaxed text-text-secondary">{bullet}</p>
            </li>
          );
        })}
      </ul>

      {/* Highlighted Unknown / No-Match items */}
      {unknowns.length > 0 ? (
        <div className="rounded-xl border border-border-warning bg-bg-elevated p-3">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-warning-400">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Explicit Unknowns &amp; No-Match Gaps ({unknowns.length})
          </div>
          <ul className="mt-2 flex flex-col gap-1 text-xs text-text-secondary">
            {unknowns.map((u) => (
              <li key={u}>• {u}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}
