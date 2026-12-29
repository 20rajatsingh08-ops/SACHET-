import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_EVIDENCE_LIMITATIONS } from "@/data/scanners";
import { TrustStatusBadge } from "./TrustStatusBadge";

export interface EvidenceDisclaimerProps {
  title?: string;
  notes?: string[];
  className?: string;
}

export function EvidenceDisclaimer({
  title = "Evidence-Based Assessment Notice",
  notes = DEFAULT_EVIDENCE_LIMITATIONS,
  className,
}: EvidenceDisclaimerProps) {
  return (
    <aside
      aria-label={title}
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-void/80 p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary">
          <Info className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          {title}
        </span>
        <TrustStatusBadge status="evidence-only" />
      </div>

      <ul className="flex flex-col gap-1 pl-6 text-[11px] leading-relaxed text-text-muted list-disc">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </aside>
  );
}
