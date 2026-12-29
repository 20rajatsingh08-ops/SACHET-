import { FileWarning, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AttachmentRiskItem } from "@/data/comms-scanner";

const SEVERITY_CLASS = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface AttachmentRiskTagProps {
  item: AttachmentRiskItem;
}

export function AttachmentRiskTag({ item }: AttachmentRiskTagProps) {
  const risky = item.severity === "critical" || item.severity === "high";

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs",
        SEVERITY_CLASS[item.severity]
      )}
    >
      {risky ? (
        <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Paperclip className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-mono font-semibold text-text-primary">
            {item.name}
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
            {item.severity}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] opacity-90">{item.reason}</p>
      </div>
    </div>
  );
}
