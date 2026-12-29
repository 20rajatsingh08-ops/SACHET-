"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";

export interface WebsiteAlternativeItem {
  name: string;
  officialUrl: string;
  reason: string;
  tradeoffs: string;
  limitations: string;
  purposeMatch?: string;
}

export interface WebsiteAlternativeCardProps {
  alternative: WebsiteAlternativeItem;
  className?: string;
}

export function WebsiteAlternativeCard({
  alternative,
  className,
}: WebsiteAlternativeCardProps) {
  const [showDetails, setShowDetails] = React.useState(false);
  const hasExternalUrl =
    alternative.officialUrl.startsWith("https://") &&
    alternative.officialUrl !== "about:blank";

  return (
    <Card
      variant="elevated"
      padding="md"
      className={className ? `flex flex-col gap-3 ${className}` : "flex flex-col gap-3"}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" size="sm" dot>
              Verified Official Portal
            </Badge>
            {alternative.purposeMatch ? (
              <Badge variant="default" size="sm">
                {alternative.purposeMatch}
              </Badge>
            ) : null}
          </div>
          <h3 className="mt-2 text-sm font-semibold text-text-primary">
            {alternative.name}
          </h3>
        </div>

        {hasExternalUrl ? (
          <ButtonLink
            href={alternative.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="sm"
            rightIcon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Open Official Site
          </ButtonLink>
        ) : null}
      </div>

      <p className="text-xs leading-relaxed text-text-secondary">
        {alternative.reason}
      </p>

      {/* HTTPS Disclaimer */}
      <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-bg-surface px-3 py-2 text-[11px] text-text-muted">
        <ShieldAlert
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-400"
          aria-hidden="true"
        />
        <span>
          HTTPS encryption alone never proves trustworthiness. Always verify the
          exact domain spelling in your browser address bar.
        </span>
      </div>

      {/* Evidence & Limitations Toggle */}
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          rightIcon={
            showDetails ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )
          }
          className="-ml-2 text-xs"
        >
          {showDetails ? "Hide Trade-offs & Limitations" : "View Trade-offs & Limitations"}
        </Button>

        {showDetails ? (
          <div className="mt-2 flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-surface p-3 text-xs text-text-secondary">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Trade-offs
              </span>
              <p className="mt-0.5 leading-relaxed">{alternative.tradeoffs}</p>
            </div>
            <div className="border-t border-border-subtle pt-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Limitations
              </span>
              <p className="mt-0.5 flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{alternative.limitations}</span>
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
