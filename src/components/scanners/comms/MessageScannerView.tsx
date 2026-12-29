"use client";

import * as React from "react";
import {
  Lock,
  MessageSquare,
  RotateCcw,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import {
  MESSAGE_SAMPLES,
  buildMockMessageResult,
  type ExtendedMessageResult,
} from "@/data/comms-scanner";
import type { MessageScanResult } from "@/types/scanners";
import {
  Badge,
  Button,
  Card,
  Chip,
  InlineAlert,
  Input,
  Textarea,
} from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { EvidenceDisclaimer } from "@/components/scanners/shared";
import { CommsVerdictPanel } from "./CommsVerdictPanel";
import { ExtractedLinkRow } from "./ExtractedLinkRow";

const CHANNELS: { id: MessageScanResult["channel"]; label: string }[] = [
  { id: "sms", label: "SMS" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "slack", label: "Slack" },
  { id: "generic", label: "Generic Chat" },
];

export function MessageScannerView() {
  const [channel, setChannel] = React.useState<MessageScanResult["channel"]>("sms");
  const [sender, setSender] = React.useState("");
  const [body, setBody] = React.useState("");
  const [result, setResult] = React.useState<ExtendedMessageResult | null>(null);

  const handleLoadSample = (sample: (typeof MESSAGE_SAMPLES)[number]) => {
    setChannel(sample.channel);
    setSender(sample.sender);
    setBody(sample.body);
    setResult(null);
  };

  const handleReset = () => {
    setSender("");
    setBody("");
    setResult(null);
  };

  const handleScan = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) return;
    setResult(buildMockMessageResult(channel, sender, body));
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="cyan" size="sm" dot>
          Dedicated Scanner · SMS &amp; Chat
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Message Scanner
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Detect smishing lures, urgency pressure, payment requests, and
          obfuscated URLs across SMS and chat messages you explicitly paste.
        </p>
      </div>

      {/* Explicit E2EE / Authorization Reminder */}
      <InlineAlert
        severity="info"
        title="End-to-End Encryption & Explicit Authorization"
      >
        SACHET never connects to or reads private E2EE chats automatically.
        Only text you intentionally paste here is inspected locally, and
        secret-like tokens are masked before preview rendering.
      </InlineAlert>

      <Card variant="glass" padding="md" className="border-border-default shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
          <div role="group" aria-label="Select messaging channel" className="flex flex-wrap gap-1.5">
            {CHANNELS.map((item) => (
              <Chip
                key={item.id}
                active={channel === item.id}
                size="sm"
                onClick={() => setChannel(item.id)}
              >
                {item.label}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MESSAGE_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample)}
                className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-1 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition-colors hover:border-border-cyan hover:bg-cyan-softer focus-ring cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleScan} className="mt-4 flex flex-col gap-4">
          <Input
            label="Sender Phone / Handle (Optional)"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder="+1-555-019-4821 or @username"
            leftIcon={<MessageSquare className="h-4 w-4" />}
          />

          <Textarea
            label="Message Content"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Paste suspicious SMS, WhatsApp, Slack, or DM text..."
            rows={5}
            hint="Secret-like passwords, OTP keys, and query tokens are masked in results."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
              <Lock className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              Zero message retention in mock preview
            </span>
            <div className="flex items-center gap-2">
              {(body || sender) && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                  onClick={handleReset}
                >
                  Clear
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!body.trim()}
                leftIcon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
              >
                Analyze Message
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {result ? (
        <div className="flex flex-col gap-5">
          <CommsVerdictPanel
            riskLevel={result.riskLevel}
            confidencePercent={result.confidencePercent}
            confidenceBand={result.confidenceBand}
            trustStatus={result.trustStatus}
            headline={result.headline}
            summary={result.summary}
            sanitizedPreview={result.sanitizedPreview}
            maskedCount={result.maskedCount}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Urgency & Payment-Scam Indicator Chips + Sender Correlation */}
            <Card variant="default" padding="md" className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Scam &amp; Urgency Indicators
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {result.indicatorChips.length > 0 ? (
                    result.indicatorChips.map((chip) => (
                      <Badge
                        key={chip}
                        variant={chip.includes("Masked") ? "purple" : "danger"}
                        size="sm"
                      >
                        {chip}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="success" size="sm">
                      No Urgency / Scam Indicators
                    </Badge>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
                  Sender / Phone Correlation ({result.senderHint})
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {result.correlationNote}
                </p>
              </div>
            </Card>

            {/* Extracted URL Preview List */}
            <Card variant="default" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-text-primary">
                  Extracted URL Previews
                </h3>
                <Badge variant="default" size="sm">
                  {result.linkItems.length} Found
                </Badge>
              </div>

              {result.linkItems.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {result.linkItems.map((link, idx) => (
                    <ExtractedLinkRow key={`${link.url}-${idx}`} link={link} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border-subtle bg-bg-elevated px-4 py-6 text-center text-xs text-text-muted">
                  No embedded URLs detected in this message.
                </p>
              )}
            </Card>
          </div>

          <EvidenceDisclaimer notes={result.limitations} />
        </div>
      ) : (
        <Card variant="default" padding="md">
          <EmptyState
            icon={<MessageSquare className="h-5 w-5 text-cyan-300" aria-hidden="true" />}
            title="Paste a message or load a sample scam fixture"
            description="Highlights urgency cues, payment lures, masked secrets, extracted URLs, and sender/phone correlation notes."
          />
        </Card>
      )}
    </div>
  );
}
