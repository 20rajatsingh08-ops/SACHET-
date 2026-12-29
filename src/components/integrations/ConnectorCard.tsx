"use client";

import { Globe, Mail, MessageSquare } from "lucide-react";
import type { IntegrationConnectorItem } from "@/data/integrations";
import { Badge, Button, Card, IconBox, Toggle } from "@/components/ui";

const CATEGORY_ICON = {
  email: <Mail className="h-4 w-4" aria-hidden="true" />,
  messaging: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
  feed: <Globe className="h-4 w-4" aria-hidden="true" />,
};

const STATE_DOT_VAR = {
  connected: "var(--conn-connected)",
  pending: "var(--conn-pending)",
  disconnected: "var(--conn-disconnected)",
  error: "var(--conn-error)",
};

export interface ConnectorCardProps {
  item: IntegrationConnectorItem;
  onToggleConnect: (id: string) => void;
  onToggleConsent: (id: string, next: boolean) => void;
}

export function ConnectorCard({
  item,
  onToggleConnect,
  onToggleConsent,
}: ConnectorCardProps) {
  const isConnected = item.state === "connected";

  return (
    <Card variant="default" padding="md" className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <IconBox tone={isConnected ? "cyan" : "neutral"} size="md">
            {CATEGORY_ICON[item.category]}
          </IconBox>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              {item.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: STATE_DOT_VAR[item.state] }}
                />
                {item.state}
              </span>
              <Badge
                variant={item.state === "error" ? "warning" : "default"}
                size="sm"
              >
                {item.quotaBadge}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-text-secondary">
        {item.description}
      </p>

      {/* Permission Scopes */}
      <ul className="flex flex-wrap gap-1.5">
        {item.scopes.map((scope) => (
          <li
            key={scope}
            className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-0.5 font-mono text-[10px] text-text-muted"
          >
            {scope}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-3 border-t border-border-subtle pt-3.5">
        <Toggle
          checked={item.consentEnabled}
          onChange={(next) => onToggleConsent(item.id, next)}
          label="Explicit data consent"
          description={`Last sync: ${item.lastSync}`}
          tone="cyan"
        />

        <Button
          type="button"
          variant={isConnected ? "secondary" : "outline"}
          size="sm"
          fullWidth
          onClick={() => onToggleConnect(item.id)}
        >
          {isConnected ? "Disconnect" : "Connect"}
        </Button>
      </div>
    </Card>
  );
}
