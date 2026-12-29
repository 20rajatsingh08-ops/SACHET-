import * as React from "react";
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  ShieldQuestion,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrustStatusKind } from "@/types/scanners";

const STATUS_META: Record<
  TrustStatusKind,
  { label: string; className: string; icon: React.ReactNode }
> = {
  unknown: {
    label: "Unknown",
    className: "trust-status-unknown",
    icon: <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />,
  },
  unverified: {
    label: "Unverified",
    className: "trust-status-unverified",
    icon: <ShieldQuestion className="h-3 w-3 shrink-0" aria-hidden="true" />,
  },
  "evidence-only": {
    label: "Evidence Only",
    className: "trust-status-evidence-only",
    icon: <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />,
  },
  verified: {
    label: "Verified Signal",
    className: "trust-status-verified",
    icon: <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />,
  },
};

export interface TrustStatusBadgeProps {
  status: TrustStatusKind;
  customLabel?: string;
  className?: string;
}

export function TrustStatusBadge({
  status,
  customLabel,
  className,
}: TrustStatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap",
        meta.className,
        className
      )}
    >
      {meta.icon}
      <span>{customLabel ?? meta.label}</span>
    </span>
  );
}
