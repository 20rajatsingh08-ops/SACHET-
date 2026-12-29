import { AlertTriangle, CheckCircle2, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ThreatFeedProvider } from "@/data/threat-intel";
import { Card } from "@/components/ui";

const STATUS_META = {
  fresh: {
    label: "Fresh",
    className: "policy-badge-pass",
    icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  stale: {
    label: "Stale Data",
    className: "policy-badge-warn",
    icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  quota_limited: {
    label: "Quota Limit",
    className: "trust-status-evidence-only",
    icon: <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
};

export interface ProviderStatusStripProps {
  providers: ThreatFeedProvider[];
}

export function ProviderStatusStrip({ providers }: ProviderStatusStripProps) {
  return (
    <Card variant="default" padding="md">
      <h2 className="text-sm font-semibold text-text-primary">
        Provider Health, Freshness &amp; Quotas
      </h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {providers.map((provider) => {
          const meta = STATUS_META[provider.status];
          return (
            <div
              key={provider.id}
              className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-elevated p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-text-primary">
                  {provider.name}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap",
                    meta.className
                  )}
                >
                  {meta.icon}
                  {meta.label}
                </span>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-text-muted">
                <span>Sync: {provider.lastSync}</span>
                <span>{provider.quotaNote}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
