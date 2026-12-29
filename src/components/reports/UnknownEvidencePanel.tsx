import { HelpCircle, ShieldQuestion } from "lucide-react";
import type { TrustStatusKind } from "@/types/scanners";
import { TrustStatusBadge } from "@/components/scanners/shared";

export interface UnknownEvidencePanelProps {
  trustStatus: TrustStatusKind;
  unknowns: string[];
}

export function UnknownEvidencePanel({
  trustStatus,
  unknowns,
}: UnknownEvidencePanelProps) {
  return (
    <section
      aria-label="Unknowns and unverified indicators"
      className="report-unknown-panel flex h-full flex-col gap-3 rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-warning-400">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Unknowns &amp; Gaps
        </span>
        <TrustStatusBadge status={trustStatus} />
      </div>

      <ul className="flex flex-1 flex-col gap-2">
        {unknowns.map((item) => (
          <li
            key={item}
            className="rounded-lg border border-border-warning/35 bg-bg-elevated/80 px-3 py-2 text-xs leading-relaxed text-text-secondary"
          >
            {item}
          </li>
        ))}
      </ul>

      <div className="flex items-start gap-2 border-t border-border-warning/30 pt-2.5 text-[11px] font-medium text-warning-400">
        <ShieldQuestion className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Absence of a match ≠ safe. Verify unverified origins manually.</span>
      </div>
    </section>
  );
}
