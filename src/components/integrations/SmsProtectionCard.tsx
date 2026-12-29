"use client";

import * as React from "react";
import { RotateCcw, Search, ShieldCheck, Smartphone } from "lucide-react";
import {
  submitSmsIntake,
  type ConnectorStatusItem,
  type SmsIntakeResponse,
  type SmsSourceMode,
} from "@/lib/api";
import {
  Badge,
  Button,
  Card,
  InlineAlert,
  Input,
  Textarea,
  Toggle,
} from "@/components/ui";

export interface SmsProtectionCardProps {
  status?: ConnectorStatusItem;
  busy?: boolean;
  onDisconnect: () => void;
  onScanComplete?: () => void;
}

const RISK_VARIANT: Record<
  SmsIntakeResponse["risk_level"],
  "danger" | "warning" | "cyan" | "success" | "default"
> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "success",
  unknown: "default",
};

export function SmsProtectionCard({
  status,
  busy = false,
  onDisconnect,
  onScanComplete,
}: SmsProtectionCardProps) {
  const [consentVerified, setConsentVerified] = React.useState(true);
  const [sourceMode, setSourceMode] =
    React.useState<SmsSourceMode>("share_sheet");
  const [senderHandle, setSenderHandle] = React.useState("");
  const [messageText, setMessageText] = React.useState("");
  const [scanning, setScanning] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<SmsIntakeResponse | null>(null);

  const enabled = status?.enabled ?? true;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !consentVerified) return;
    setScanning(true);
    setErrorMsg(null);
    try {
      const resp = await submitSmsIntake({
        sender_handle: senderHandle.trim(),
        message_text: messageText.trim(),
        source_mode: sourceMode,
        consent_verified: consentVerified,
      });
      setResult(resp.data);
      onScanComplete?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to analyze SMS message."
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                SMS Protection
              </h2>
              <Badge variant={enabled ? "success" : "danger"} size="sm" dot>
                {enabled ? "Share-Sheet Ready" : "Disconnected"}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              Check fake parcel delivery links, banking/KYC urgency scams, and
              callback numbers with OTP/phone redaction.
            </p>
          </div>
        </div>

        {enabled ? (
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={busy}
            onClick={onDisconnect}
          >
            Disconnect
          </Button>
        ) : null}
      </div>

      <InlineAlert severity="info" title="OS Permission & Privacy Notice">
        SACHET never reads SMS in the background. Only messages you
        explicitly share via Android Share-Sheet or paste here are analyzed, and
        OTPs/phone numbers are redacted before external LLM calls.
      </InlineAlert>

      <div className="rounded-xl border border-border-subtle bg-bg-surface p-3">
        <Toggle
          checked={consentVerified}
          onChange={setConsentVerified}
          label="Explicit SMS scan consent"
          description="Required before submitting shared or pasted SMS text"
          tone="cyan"
        />
      </div>

      <form onSubmit={handleAnalyze} className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-secondary">
            Intake Mode:
          </span>
          {(
            [
              ["share_sheet", "Android Share-Sheet"],
              ["manual_paste", "Manual Paste"],
              ["explicit_permission", "Explicit Permission"],
            ] as const
          ).map(([mode, label]) => (
            <Button
              key={mode}
              type="button"
              size="sm"
              variant={sourceMode === mode ? "primary" : "outline"}
              onClick={() => setSourceMode(mode)}
            >
              {label}
            </Button>
          ))}
        </div>

        <Input
          label="Sender Number or ID (Optional)"
          placeholder="e.g. +15550192834 or AX-BANKTX"
          value={senderHandle}
          onChange={(e) => setSenderHandle(e.target.value)}
        />

        <Textarea
          label="SMS Message Text"
          placeholder="Paste suspicious delivery, banking, or KYC SMS text..."
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          rows={3}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={scanning}
            disabled={!consentVerified || !messageText.trim() || !enabled}
            leftIcon={<Search className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Check SMS
          </Button>
          {messageText || result ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSenderHandle("");
                setMessageText("");
                setResult(null);
                setErrorMsg(null);
              }}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Reset
            </Button>
          ) : null}
        </div>
      </form>

      {errorMsg ? (
        <InlineAlert severity="critical" title="SMS Check Failed">
          {errorMsg}
        </InlineAlert>
      ) : null}

      {result ? (
        <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={RISK_VARIANT[result.risk_level]} size="sm" dot>
              Risk: {result.risk_level.toUpperCase()}
            </Badge>
            <Badge variant="cyan" size="sm">
              Confidence:{" "}
              {result.confidence_percent !== null
                ? `${result.confidence_percent}% (${result.confidence_band})`
                : result.confidence_band}
            </Badge>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-elevated p-2 font-mono text-[11px] text-text-secondary">
            Redacted Preview: {result.indicators.redacted_text}
          </div>

          {(result.indicators.delivery_scam_cues.length > 0 ||
            result.indicators.banking_kyc_cues.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {[
                ...result.indicators.delivery_scam_cues,
                ...result.indicators.banking_kyc_cues,
              ].map((cue) => (
                <Badge key={cue} variant="warning" size="sm">
                  {cue}
                </Badge>
              ))}
            </div>
          )}

          {result.unknowns.length > 0 ? (
            <p className="text-[11px] text-text-muted">
              {result.unknowns.join(" ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
        <span>
          Scope: {status?.privacy_scope ?? "sms.explicit_share_sheet_and_paste_only"}
        </span>
      </div>
    </Card>
  );
}
