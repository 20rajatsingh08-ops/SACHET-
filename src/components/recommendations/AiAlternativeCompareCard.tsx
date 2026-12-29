"use client";

import * as React from "react";
import { AlertTriangle, Calendar, ExternalLink, ShieldCheck } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";

export interface AiAlternativeCompareItem {
  platformId: string;
  platformName: string;
  tier: "consumer" | "enterprise" | "local";
  officialPolicyUrl: string;
  trainingPolicy: string;
  retentionPolicy: string;
  optOutAvailable: string;
  deletionPolicy: string;
  fileHandlingPolicy: string;
  retrievedAt: string;
  limitations: string;
}

export interface AiAlternativeCompareCardProps {
  item: AiAlternativeCompareItem;
  onPrepareHandoff?: (item: AiAlternativeCompareItem) => void;
  className?: string;
}

export function AiAlternativeCompareCard({
  item,
  onPrepareHandoff,
  className,
}: AiAlternativeCompareCardProps) {
  const tierVariant =
    item.tier === "local"
      ? "success"
      : item.tier === "enterprise"
        ? "cyan"
        : "warning";

  return (
    <Card
      variant="elevated"
      padding="md"
      className={className ? `flex flex-col gap-3.5 ${className}` : "flex flex-col gap-3.5"}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={tierVariant} size="sm" dot>
              {item.tier.toUpperCase()}
            </Badge>
            <Badge variant="default" size="sm">
              <Calendar className="mr-1 h-3 w-3" aria-hidden="true" />
              Policy: {item.retrievedAt}
            </Badge>
          </div>
          <h3 className="mt-2 text-base font-semibold text-text-primary">
            {item.platformName}
          </h3>
        </div>

        <a
          href={item.officialPolicyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-surface px-2.5 py-1.5 text-xs font-medium text-cyan-400 transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          Official Policy
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {/* Policy Comparison Rows */}
      <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
        <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Training Data Usage
          </dt>
          <dd className="mt-1 text-text-primary">{item.trainingPolicy}</dd>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Retention Window
          </dt>
          <dd className="mt-1 text-text-primary">{item.retentionPolicy}</dd>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Opt-Out Control
          </dt>
          <dd className="mt-1 text-text-primary">{item.optOutAvailable}</dd>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Deletion Policy
          </dt>
          <dd className="mt-1 text-text-primary">{item.deletionPolicy}</dd>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5 sm:col-span-2">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Uploaded File Handling
          </dt>
          <dd className="mt-1 text-text-primary">{item.fileHandlingPolicy}</dd>
        </div>
      </dl>

      {/* Never 100% Safe Notice */}
      <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-bg-surface px-3 py-2 text-[11px] text-text-muted">
        <AlertTriangle
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-400"
          aria-hidden="true"
        />
        <span>
          <strong className="text-text-secondary">Never 100% safe:</strong>{" "}
          {item.limitations}
        </span>
      </div>

      {onPrepareHandoff ? (
        <div className="flex justify-end pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />}
            onClick={() => onPrepareHandoff(item)}
          >
            Prepare Redacted Handoff
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
