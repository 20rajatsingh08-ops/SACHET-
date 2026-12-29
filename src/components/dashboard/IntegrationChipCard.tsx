import * as React from "react";
import { Chrome, Code2, Globe, Mail, MessageSquare } from "lucide-react";
import type { IntegrationConnectionState, IntegrationStatus } from "@/types/app";

const CATEGORY_ICONS: Record<IntegrationStatus["category"], React.ReactNode> = {
  browser: <Chrome className="h-4 w-4" aria-hidden="true" />,
  email: <Mail className="h-4 w-4" aria-hidden="true" />,
  messaging: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
  siem: <Globe className="h-4 w-4" aria-hidden="true" />,
  api: <Code2 className="h-4 w-4" aria-hidden="true" />,
};

const STATE_META: Record<
  IntegrationConnectionState,
  { label: string; dotVar: string }
> = {
  connected: { label: "Connected", dotVar: "var(--conn-connected)" },
  pending: { label: "Pending", dotVar: "var(--conn-pending)" },
  disconnected: { label: "Disconnected", dotVar: "var(--conn-disconnected)" },
  error: { label: "Error", dotVar: "var(--conn-error)" },
};

export interface IntegrationChipCardProps {
  integration: IntegrationStatus;
}

export function IntegrationChipCard({ integration }: IntegrationChipCardProps) {
  const meta = STATE_META[integration.state];

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated/90 p-3.5 transition-colors hover:border-border-default">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-2 text-cyan-300">
          {CATEGORY_ICONS[integration.category]}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: meta.dotVar }}
          />
          {meta.label}
        </span>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-text-primary">
          {integration.name}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-text-muted">
          {integration.lastSyncedAt ?? integration.description}
        </p>
      </div>
    </div>
  );
}
