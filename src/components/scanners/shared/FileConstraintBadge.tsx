import { HardDrive, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FileConstraintBadgeProps {
  acceptLabel: string;
  maxSizeMb: number;
  warning?: boolean;
  className?: string;
}

export function FileConstraintBadge({
  acceptLabel,
  maxSizeMb,
  warning = false,
  className,
}: FileConstraintBadgeProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
          warning
            ? "file-limit-banner"
            : "border-border-default bg-surface-2 text-text-secondary"
        )}
      >
        <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
        Types: {acceptLabel}
      </span>

      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
          warning
            ? "file-limit-banner"
            : "border-border-default bg-surface-2 text-text-secondary"
        )}
      >
        <HardDrive className="h-3 w-3 shrink-0" aria-hidden="true" />
        Max: {maxSizeMb} MB
      </span>
    </div>
  );
}
