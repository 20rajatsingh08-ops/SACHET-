import { ArrowDown, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RedirectHop } from "@/types/scanners";
import { Badge, Card } from "@/components/ui";

export interface RedirectChainCardProps {
  hops: RedirectHop[];
}

export function RedirectChainCard({ hops }: RedirectChainCardProps) {
  return (
    <Card variant="default" padding="md">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <h3 className="text-sm font-semibold text-text-primary">
          Redirect Chain Preview
        </h3>
        <Badge variant="default" size="sm">
          {hops.length} {hops.length === 1 ? "Hop" : "Hops"}
        </Badge>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {hops.map((hop, index) => (
          <div key={hop.step} className="flex flex-col items-stretch">
            <div
              className={cn(
                "flex flex-col gap-1.5 rounded-xl p-3.5",
                hop.flagged ? "redirect-hop-flagged" : "redirect-hop"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                    Hop {hop.step}
                  </span>
                  <Badge
                    variant={hop.flagged ? "danger" : hop.statusCode === 0 ? "warning" : "success"}
                    size="sm"
                  >
                    {hop.statusCode === 0 ? "Unreachable" : `HTTP ${hop.statusCode}`}
                  </Badge>
                </div>
                {hop.flagged && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-danger-300">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    Flagged
                  </span>
                )}
              </div>

              <p className="truncate font-mono text-xs text-text-primary">
                {hop.url}
              </p>
              {hop.note && (
                <p className="text-[11px] text-text-secondary">{hop.note}</p>
              )}
            </div>

            {index < hops.length - 1 && (
              <div aria-hidden="true" className="flex justify-center py-1">
                <ArrowDown className="h-3.5 w-3.5 text-text-subtle" />
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
