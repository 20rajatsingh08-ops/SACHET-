"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertSeverity, SecurityAlert } from "@/types/app";

const SEVERITY_BADGE_CLASSES: Record<AlertSeverity, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  info: "severity-info",
};

const SEVERITY_DOT_VAR: Record<AlertSeverity, string> = {
  critical: "var(--severity-critical-dot)",
  high: "var(--severity-high-dot)",
  medium: "var(--severity-medium-dot)",
  low: "var(--severity-low-dot)",
  info: "var(--severity-info-dot)",
};

export interface AlertFeedItemProps {
  alert: SecurityAlert;
  onDismiss: (id: string) => void;
}

export function AlertFeedItem({ alert, onDismiss }: AlertFeedItemProps) {
  return (
    <article className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated/85 p-4 transition-colors hover:border-border-default">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
              SEVERITY_BADGE_CLASSES[alert.severity]
            )}
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: SEVERITY_DOT_VAR[alert.severity] }}
            />
            {alert.severity}
          </span>
          <span className="font-mono text-[11px] text-text-muted">
            {alert.timestamp}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(alert.id)}
          aria-label={`Dismiss alert: ${alert.title}`}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-text-primary">
          {alert.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          {alert.summary}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
        <span className="font-mono text-[11px] text-text-muted">
          Confidence: <strong className="text-text-secondary">{alert.confidence}%</strong>
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onDismiss(alert.id)}
            className="text-xs font-medium text-text-muted transition-colors hover:text-text-primary focus-ring rounded-sm cursor-pointer"
          >
            Dismiss
          </button>
          <Link
            href="/scan"
            className="inline-flex items-center gap-1 font-medium text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
          >
            View Report
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
