"use client";

import * as React from "react";
import { Bot, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import type { ConnectorStatusItem } from "@/lib/api";
import { Badge, Button, Card, InlineAlert } from "@/components/ui";

export interface TelegramBotCardProps {
  status: ConnectorStatusItem;
  busy?: boolean;
  onToggleConnection: (connect: boolean) => void;
}

export function TelegramBotCard({
  status,
  busy = false,
  onToggleConnection,
}: TelegramBotCardProps) {
  const [showSetup, setShowSetup] = React.useState(false);

  const badgeLabel = !status.enabled
    ? "Disconnected"
    : status.configured
      ? "Configured"
      : "Setup Required";

  const badgeVariant = !status.enabled
    ? "danger"
    : status.configured
      ? "success"
      : "warning";

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                Telegram Bot Connector
              </h2>
              <Badge variant={badgeVariant} size="sm" dot>
                {badgeLabel}
              </Badge>
            </div>
            <p className="mt-0.5 font-mono text-xs text-text-muted">
              {status.bot_username
                ? `@${status.bot_username.replace(/^@/, "")}`
                : "Bot username not configured"}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={status.enabled ? "danger" : "secondary"}
          size="sm"
          disabled={busy}
          onClick={() => onToggleConnection(!status.enabled)}
        >
          {status.enabled ? "Disconnect" : "Enable Consent"}
        </Button>
      </div>

      <InlineAlert severity="info" title="Privacy Guarantee">
        Analyzes only messages you forward or send via <code>/check</code>.
        Unrelated group chatter is ignored and raw bot tokens are never exposed.
      </InlineAlert>

      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowSetup((prev) => !prev)}
          aria-expanded={showSetup}
          rightIcon={
            showSetup ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )
          }
          className="-ml-2 text-xs"
        >
          {showSetup ? "Hide Setup Instructions" : "View Setup Instructions"}
        </Button>

        {showSetup ? (
          <ol className="mt-2 flex list-decimal flex-col gap-1.5 rounded-xl border border-border-subtle bg-bg-surface p-3 pl-7 text-xs text-text-secondary">
            <li>
              Set <code>TELEGRAM_BOT_TOKEN</code>,{" "}
              <code>TELEGRAM_WEBHOOK_SECRET</code>, and{" "}
              <code>TELEGRAM_BOT_USERNAME</code> in backend runtime secrets.
            </li>
            <li>
              Point Telegram <code>setWebhook</code> to{" "}
              <code>/api/v1/integrations/telegram/webhook</code> with the{" "}
              <code>X-Telegram-Bot-Api-Secret-Token</code> header.
            </li>
            <li>
              Forward suspicious messages or run <code>/check &lt;url&gt;</code>{" "}
              directly in chat.
            </li>
          </ol>
        ) : null}
      </div>

      <div className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
        <span>Scope: {status.privacy_scope}</span>
      </div>
    </Card>
  );
}
