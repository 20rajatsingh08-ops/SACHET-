import { ExternalLink, ShieldAlert, ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExtractedLinkItem } from "@/data/comms-scanner";
import { Badge } from "@/components/ui/Badge";

export interface ExtractedLinkRowProps {
  link: ExtractedLinkItem;
}

export function ExtractedLinkRow({ link }: ExtractedLinkRowProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-xl border p-3.5",
        link.status === "flagged"
          ? "border-border-danger bg-danger-soft/35"
          : "border-border-subtle bg-bg-elevated"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {link.status === "flagged" ? (
            <ShieldAlert className="h-4 w-4 text-danger-400" aria-hidden="true" />
          ) : link.status === "unverified" ? (
            <ShieldQuestion className="h-4 w-4 text-warning-400" aria-hidden="true" />
          ) : (
            <ExternalLink className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          )}
          <Badge
            variant={
              link.status === "flagged"
                ? "danger"
                : link.status === "unverified"
                  ? "warning"
                  : "success"
            }
            size="sm"
          >
            {link.status}
          </Badge>
          {link.redacted && (
            <Badge variant="purple" size="sm">
              Query Masked
            </Badge>
          )}
        </div>
      </div>

      <p className="truncate font-mono text-xs text-text-primary">{link.url}</p>
      <p className="text-[11px] text-text-secondary">{link.note}</p>
    </div>
  );
}
