import * as React from "react";
import {
  Bot,
  Eye,
  Film,
  Fingerprint,
  Globe,
  Link2,
  Mail,
  ShieldAlert,
} from "lucide-react";
import type { CapabilityIconKey, CapabilityModule } from "@/data/platform";
import { Badge, IconBox } from "@/components/ui";

const MODULE_ICONS: Record<CapabilityIconKey, React.ReactNode> = {
  communication: <Mail className="h-5 w-5" aria-hidden="true" />,
  urls: <Link2 className="h-5 w-5" aria-hidden="true" />,
  identity: <Fingerprint className="h-5 w-5" aria-hidden="true" />,
  media: <Film className="h-5 w-5" aria-hidden="true" />,
  privacy: <Eye className="h-5 w-5" aria-hidden="true" />,
  advisor: <Bot className="h-5 w-5" aria-hidden="true" />,
  threat_intel: <Globe className="h-5 w-5" aria-hidden="true" />,
  response: <ShieldAlert className="h-5 w-5" aria-hidden="true" />,
};

export interface CapabilityCardProps {
  module: CapabilityModule;
}

export function CapabilityCard({ module }: CapabilityCardProps) {
  return (
    <article className="module-card group relative flex h-full flex-col rounded-xl p-5">
      {/* Subtle top-edge highlight appearing on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-brand opacity-0 transition-opacity duration-200 group-hover:opacity-75"
      />

      <div className="flex items-start justify-between gap-3">
        <IconBox tone={module.tone} size="md">
          {MODULE_ICONS[module.icon]}
        </IconBox>
        <Badge variant="default" size="sm">
          {module.tag}
        </Badge>
      </div>

      <h3 className="mt-4 text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-cyan-300">
        {module.title}
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
        {module.description}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-3.5 text-xs">
        <span className="text-text-muted">{module.metricLabel}</span>
        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
          {module.metricValue}
        </span>
      </div>
    </article>
  );
}
