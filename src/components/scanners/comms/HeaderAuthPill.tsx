import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { EmailHeaderCheck } from "@/types/scanners";

const STATUS_META = {
  pass: {
    label: "Pass (Evidence)",
    className: "policy-badge-pass",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  warn: {
    label: "Warning",
    className: "policy-badge-warn",
    icon: <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  fail: {
    label: "Fail",
    className: "policy-badge-block",
    icon: <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  unknown: {
    label: "Unknown",
    className: "trust-status-unverified",
    icon: <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
};

export interface HeaderAuthPillProps {
  check: EmailHeaderCheck;
}

export function HeaderAuthPill({ check }: HeaderAuthPillProps) {
  const meta = STATUS_META[check.status];

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-elevated p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-text-primary">
          {check.name}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
            meta.className
          )}
        >
          {meta.icon}
          {meta.label}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed text-text-secondary">
        {check.detail}
      </p>
    </div>
  );
}
