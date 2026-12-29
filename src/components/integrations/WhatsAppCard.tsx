"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  Lock,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import {
  updateConnectorPermissions,
  type ConnectorStatusItem,
} from "@/lib/api";
import { Badge, Button, Card, InlineAlert, Toggle } from "@/components/ui";

export interface WhatsAppCardProps {
  status: ConnectorStatusItem;
  busy?: boolean;
  onToggleConnection: (connect: boolean) => void;
}

export function WhatsAppCard({
  status,
  busy = false,
  onToggleConnection,
}: WhatsAppCardProps) {
  const [showSetup, setShowSetup] = React.useState(false);
  const [forwardIntake, setForwardIntake] = React.useState(true);
  const [scopeBusy, setScopeBusy] = React.useState(false);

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

  const handleToggleForwardScope = async (next: boolean) => {
    setForwardIntake(next);
    setScopeBusy(true);
    try {
      await updateConnectorPermissions("whatsapp", {
        "whatsapp.forward_intake": next,
      });
    } catch {
      // Keep UI responsive in offline/mock mode.
    } finally {
      setScopeBusy(false);
    }
  };

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-purple bg-purple-soft text-purple-300">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                WhatsApp Forward-to-Check
              </h2>
              <Badge variant={badgeVariant} size="sm" dot>
                {badgeLabel}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              Analyze suspicious links or messages you manually forward to the
              WhatsApp Business intake number.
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

      <InlineAlert severity="info" title="E2EE Privacy Guarantee">
        <span className="inline-flex items-start gap-1.5">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Only messages you manually forward to the intake bot are analyzed;
            private chats are never accessed.
          </span>
        </span>
      </InlineAlert>

      <div className="rounded-xl border border-border-subtle bg-bg-surface p-3">
        <Toggle
          checked={forwardIntake}
          disabled={scopeBusy || !status.enabled}
          onChange={handleToggleForwardScope}
          label="whatsapp.forward_intake"
          description="Allow scanning explicitly forwarded messages via webhook"
          tone="cyan"
        />
      </div>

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
          {showSetup
            ? "Hide Webhook & Setup Instructions"
            : "View Webhook & Setup Instructions"}
        </Button>

        {showSetup ? (
          <ol className="mt-2 flex list-decimal flex-col gap-1.5 rounded-xl border border-border-subtle bg-bg-surface p-3 pl-7 text-xs text-text-secondary">
            <li>
              Configure <code>WHATSAPP_VERIFY_TOKEN</code>,{" "}
              <code>WHATSAPP_APP_SECRET</code>,{" "}
              <code>WHATSAPP_PHONE_NUMBER_ID</code>, and{" "}
              <code>WHATSAPP_ACCESS_TOKEN</code> in backend runtime secrets.
            </li>
            <li>
              Set Meta Cloud API webhook callback URL to{" "}
              <code>/api/v1/integrations/whatsapp/webhook</code> (verified via{" "}
              <code>X-Hub-Signature-256</code> HMAC).
            </li>
            <li>
              Forward any suspicious message or URL to your configured intake
              number to receive separate Risk &amp; Confidence feedback.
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
