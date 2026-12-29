import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const ASSURANCE_ITEMS = [
  {
    icon: Lock,
    title: "No Raw Password Storage",
    description:
      "Production auth uses salted hashing and TLS — this mock preview stores only session state locally.",
  },
  {
    icon: UserCheck,
    title: "Explicit User Consent",
    description:
      "Scanning, telemetry, and email digests are strictly opt-in and editable anytime in Settings.",
  },
  {
    icon: ShieldCheck,
    title: "Zero-Retention Defaults",
    description:
      "Submitted artifacts and prompts are never retained or used to train shared models.",
  },
];

export interface AuthAssuranceStripProps {
  className?: string;
}

export function AuthAssuranceStrip({ className }: AuthAssuranceStripProps) {
  return (
    <div
      className={cn(
        "auth-assurance-strip grid w-full max-w-4xl grid-cols-1 gap-4 rounded-xl px-5 py-4 sm:grid-cols-3",
        className
      )}
      aria-label="Security and privacy assurances"
    >
      {ASSURANCE_ITEMS.map(({ icon: Icon, title, description }) => (
        <div key={title} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border-cyan/60 bg-cyan-softer text-cyan-300"
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text-primary">{title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-text-muted">
              {description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
