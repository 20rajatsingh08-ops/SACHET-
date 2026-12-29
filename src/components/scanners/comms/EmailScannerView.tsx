"use client";

import * as React from "react";
import { Mail, RotateCcw, ScanSearch, Sparkles } from "lucide-react";
import {
  EMAIL_SAMPLES,
  buildMockEmailResult,
  type ExtendedEmailResult,
} from "@/data/comms-scanner";
import {
  Badge,
  Button,
  Card,
  InlineAlert,
  Input,
  Textarea,
} from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { EvidenceDisclaimer } from "@/components/scanners/shared";
import { AttachmentRiskTag } from "./AttachmentRiskTag";
import { CommsVerdictPanel } from "./CommsVerdictPanel";
import { ExtractedLinkRow } from "./ExtractedLinkRow";
import { HeaderAuthPill } from "./HeaderAuthPill";

export function EmailScannerView() {
  const [sender, setSender] = React.useState("");
  const [replyTo, setReplyTo] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [attachments, setAttachments] = React.useState("");
  const [headerPreset, setHeaderPreset] = React.useState<
    "spoof" | "warn" | "pass" | undefined
  >(undefined);
  const [result, setResult] = React.useState<ExtendedEmailResult | null>(null);

  const handleLoadSample = (sample: (typeof EMAIL_SAMPLES)[number]) => {
    setSender(sample.sender);
    setReplyTo(sample.replyTo);
    setSubject(sample.subject);
    setBody(sample.body);
    setAttachments(sample.attachments);
    setHeaderPreset(sample.headerPreset);
    setResult(null);
  };

  const handleReset = () => {
    setSender("");
    setReplyTo("");
    setSubject("");
    setBody("");
    setAttachments("");
    setHeaderPreset(undefined);
    setResult(null);
  };

  const handleScan = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim() && !sender.trim() && !subject.trim()) return;
    setResult(
      buildMockEmailResult({
        sender,
        replyTo,
        subject,
        body,
        attachments,
        headerPreset,
      })
    );
  };

  const hasInput = Boolean(sender || replyTo || subject || body || attachments);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="accent" size="sm" dot>
          Dedicated Scanner · Header &amp; Body Forensics
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Email Scanner
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Inspect sender mismatches, SPF/DKIM/DMARC authentication evidence,
          masked body snippets, links, and risky attachments.
        </p>
      </div>

      <Card variant="glass" padding="md" className="border-border-default shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
          <p className="text-xs font-medium text-text-secondary">
            One-click email sample fixtures:
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {EMAIL_SAMPLES.map((sample) => (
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="From Address"
              value={sender}
              onChange={(e) => {
                setSender(e.target.value);
                setHeaderPreset(undefined);
              }}
              placeholder="sender@domain.example"
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              label="Reply-To Address (Optional)"
              value={replyTo}
              onChange={(e) => {
                setReplyTo(e.target.value);
                setHeaderPreset(undefined);
              }}
              placeholder="reply@domain.example"
            />
          </div>

          <Input
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Overdue Invoice #INV-99812"
          />

          <Textarea
            label="Email Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Paste email body content — API keys, passwords, and PII are masked in preview..."
            rows={5}
          />

          <Input
            label="Attachment Filenames (comma-separated, optional)"
            value={attachments}
            onChange={(e) => setAttachments(e.target.value)}
            placeholder="Invoice.pdf.iso, Report.xlsm"
            hint="Flags double extensions, macro-enabled Office files, and compressed archives."
          />

          <div className="flex flex-wrap items-center justify-end gap-2">
            {hasInput && (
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
              disabled={!hasInput}
              leftIcon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
            >
              Analyze Email
            </Button>
          </div>
        </form>
      </Card>

      {result ? (
        <div className="flex flex-col gap-5">
          {result.senderMismatch && (
            <InlineAlert
              severity="critical"
              title="Lookalike / Reply-To Sender Mismatch Detected"
            >
              Replies route to{" "}
              <strong className="font-mono">{result.replyTo}</strong> instead of{" "}
              <strong className="font-mono">{result.senderAddress}</strong>.
              This is a common Business Email Compromise (BEC) spoofing indicator.
            </InlineAlert>
          )}

          <CommsVerdictPanel
            riskLevel={result.riskLevel}
            confidencePercent={result.confidencePercent}
            confidenceBand={result.confidenceBand}
            trustStatus={result.trustStatus}
            headline={result.headline}
            summary={result.summary}
            sanitizedPreview={result.sanitizedBodyPreview}
            maskedCount={result.maskedEntityCount}
          />

          {/* SPF / DKIM / DMARC / Reply-To Evidence Cards */}
          <Card variant="default" padding="md" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-text-primary">
                Authentication Header Evidence (SPF / DKIM / DMARC)
              </h3>
              <Badge variant="accent" size="sm">
                Evidence Only · Not Proof
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {result.headerChecks.map((check) => (
                <HeaderAuthPill key={check.name} check={check} />
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Attachment Risk Tags */}
            <Card variant="default" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-text-primary">
                  Attachment Risk Tags
                </h3>
                <Badge variant="default" size="sm">
                  {result.attachmentItems.length} Listed
                </Badge>
              </div>
              {result.attachmentItems.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {result.attachmentItems.map((item) => (
                    <AttachmentRiskTag key={item.name} item={item} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border-subtle bg-bg-elevated px-4 py-6 text-center text-xs text-text-muted">
                  No attachment filenames supplied.
                </p>
              )}
            </Card>

            {/* Extracted Links */}
            <Card variant="default" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-text-primary">
                  Extracted Body Links
                </h3>
                <Badge variant="default" size="sm">
                  {result.extractedLinks.length} Found
                </Badge>
              </div>
              {result.extractedLinks.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {result.extractedLinks.map((link, idx) => (
                    <ExtractedLinkRow key={`${link.url}-${idx}`} link={link} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border-subtle bg-bg-elevated px-4 py-6 text-center text-xs text-text-muted">
                  No links detected inside the email body.
                </p>
              )}
            </Card>
          </div>

          <EvidenceDisclaimer notes={result.limitations} />
        </div>
      ) : (
        <Card variant="default" padding="md">
          <EmptyState
            icon={<Mail className="h-5 w-5 text-accent-300" aria-hidden="true" />}
            title="Select a sample email fixture or paste content above"
            description="Inspects SPF/DKIM/DMARC evidence, Reply-To mismatches, risky attachments, and masks any secret-like tokens in the body preview."
          />
        </Card>
      )}
    </div>
  );
}
