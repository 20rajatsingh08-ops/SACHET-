"use client";

import { Chrome, Code2, Mail, MessageSquare } from "lucide-react";
import type { IntegrationStatus } from "@/types/app";
import { Badge, IconBox, Toggle } from "@/components/ui";

const CATEGORY_ICONS = {
  browser: <Chrome className="h-4 w-4" aria-hidden="true" />,
  email: <Mail className="h-4 w-4" aria-hidden="true" />,
  messaging: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
  siem: <Code2 className="h-4 w-4" aria-hidden="true" />,
  api: <Code2 className="h-4 w-4" aria-hidden="true" />,
};

export interface IntegrationPreviewRowProps {
  integration: IntegrationStatus;
  enabled: boolean;
  onToggle: (id: string, next: boolean) => void;
}

export function IntegrationPreviewRow({
  integration,
  enabled,
  onToggle,
}: IntegrationPreviewRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border-default bg-surface-1 p-4 transition-colors hover:border-border-strong">
      <div className="flex min-w-0 items-start gap-3">
        <IconBox
          tone={integration.category === "browser" ? "purple" : "cyan"}
          size="md"
        >
          {CATEGORY_ICONS[integration.category]}
        </IconBox>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary">
              {integration.name}
            </h3>
            <Badge
              variant={enabled ? "cyan" : "default"}
              size="sm"
              dot={enabled}
            >
              {enabled ? "Selected" : "Optional"}
            </Badge>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {integration.description}
          </p>
        </div>
      </div>

      <Toggle
        checked={enabled}
        onChange={(next) => onToggle(integration.id, next)}
        tone={integration.category === "browser" ? "purple" : "cyan"}
        className="mt-1 shrink-0"
      />
    </div>
  );
}
