import * as React from "react";
import {
  FileSearch,
  Gauge,
  HelpCircle,
  Lock,
} from "lucide-react";
import type { TrustEvidenceItem, TrustIconKey } from "@/data/trust";
import { Badge, IconBox } from "@/components/ui";

const TRUST_ICONS: Record<TrustIconKey, React.ReactNode> = {
  confidence: <Gauge className="h-5 w-5" aria-hidden="true" />,
  citations: <FileSearch className="h-5 w-5" aria-hidden="true" />,
  limitations: <HelpCircle className="h-5 w-5" aria-hidden="true" />,
  privacy: <Lock className="h-5 w-5" aria-hidden="true" />,
};

export interface TrustCardProps {
  item: TrustEvidenceItem;
}

export function TrustCard({ item }: TrustCardProps) {
  return (
    <article className="trust-card flex h-full flex-col rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <IconBox tone={item.tone} size="md">
          {TRUST_ICONS[item.icon]}
        </IconBox>
        <Badge variant="default" size="sm">
          {item.badge}
        </Badge>
      </div>

      <h3 className="mt-4 text-base font-semibold tracking-tight text-text-primary">
        {item.title}
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
        {item.summary}
      </p>

      <div className="mt-4 border-t border-border-subtle pt-3 font-mono text-[11px] font-medium text-cyan-300">
        {item.detail}
      </div>
    </article>
  );
}
