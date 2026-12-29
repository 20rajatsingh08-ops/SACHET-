"use client";

import * as React from "react";
import { ChevronDown, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportDetailResponse } from "@/lib/api/contracts";
import type { ScannerRiskLevel } from "@/types/scanners";
import { Badge, Card } from "@/components/ui";

const SEVERITY_BADGE_CLASS: Record<ScannerRiskLevel, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface CitationsAccordionProps {
  evidence: ReportDetailResponse["evidence"];
  limitations: string[];
  createdAt: string;
}

export function CitationsAccordion({
  evidence,
  limitations,
  createdAt,
}: CitationsAccordionProps) {
  const [openId, setOpenId] = React.useState<string | null>(
    evidence[0]?.id ?? null
  );

  const formattedDate = React.useMemo(() => {
    try {
      return new Date(createdAt).toLocaleString();
    } catch {
      return createdAt;
    }
  }, [createdAt]);

  return (
    <Card variant="default" padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-5 py-4">
        <div className="flex items-center gap-2">
          <FileSearch className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <h2 className="text-base font-semibold text-text-primary">
            Supporting Citations &amp; Limitations
          </h2>
        </div>
        <Badge variant="default" size="sm">
          {evidence.length} Citations
        </Badge>
      </div>

      <div className="divide-y divide-border-subtle">
        {evidence.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `citation-panel-${item.id}`;

          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-surface-2/60 focus-ring cursor-pointer"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                      SEVERITY_BADGE_CLASS[item.severity]
                    )}
                  >
                    {item.severity}
                  </span>
                  <span className="truncate text-sm font-semibold text-text-primary">
                    {item.label}
                  </span>
                </div>

                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-text-muted transition-transform duration-200",
                    isOpen && "rotate-180 text-cyan-300"
                  )}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="bg-bg-elevated/80 px-5 pb-4 pt-1 text-xs leading-relaxed text-text-secondary"
                >
                  <p>{item.detail}</p>
                  <p className="mt-2 font-mono text-[10px] text-text-muted">
                    Recorded: {formattedDate}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {limitations.length > 0 && (
        <div className="border-t border-border-subtle bg-bg-void/70 px-5 py-3.5">
          <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Methodological Limitations
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-text-muted">
            {limitations.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
