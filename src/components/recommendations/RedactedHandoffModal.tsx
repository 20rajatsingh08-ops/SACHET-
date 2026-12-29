"use client";

import * as React from "react";
import { Check, Copy, ShieldCheck, X } from "lucide-react";
import { Badge, Button, Card, InlineAlert } from "@/components/ui";
import { sanitizeForExport } from "@/lib/redaction-guard";

export interface RedactedHandoffModalProps {
  open: boolean;
  targetPlatformName: string;
  redactedPrompt: string;
  redactedCount: number;
  entitiesMasked: string[];
  onClose: () => void;
}

export function RedactedHandoffModal({
  open,
  targetPlatformName,
  redactedPrompt,
  redactedCount,
  entitiesMasked,
  onClose,
}: RedactedHandoffModalProps) {
  const [copied, setCopied] = React.useState(false);

  const safeText = React.useMemo(
    () => sanitizeForExport(redactedPrompt),
    [redactedPrompt]
  );

  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="redacted-handoff-title"
      className="fixed inset-0 z-modal flex items-center justify-center bg-bg-overlay p-4 backdrop-blur-sm"
    >
      <Card
        variant="elevated"
        padding="lg"
        className="max-h-[85dvh] w-full max-w-[min(42rem,calc(100vw-2rem))] overflow-y-auto border border-border-strong shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <Badge variant="cyan" size="sm" dot>
              Agent 5 · Privacy Guardian Handoff
            </Badge>
            <h2
              id="redacted-handoff-title"
              className="mt-2 text-lg font-semibold text-text-primary"
            >
              Sanitized Prompt for {targetPlatformName}
            </h2>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close redacted handoff modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="success" size="sm">
              <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
              {redactedCount} sensitive token{redactedCount === 1 ? "" : "s"} masked
            </Badge>
            {entitiesMasked.map((entity) => (
              <Badge key={entity} variant="default" size="sm">
                {entity}
              </Badge>
            ))}
          </div>

          <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-xl border border-border-subtle bg-bg-surface p-3.5 font-mono text-xs leading-relaxed text-text-primary">
            {safeText || "No prompt text supplied. Enter prompt text to generate a sanitized handoff."}
          </pre>

          <InlineAlert severity="info" title="No AI platform is 100% safe">
            Review placeholders before pasting into {targetPlatformName}. Never
            re-insert raw passwords, API keys, or unredacted customer PII.
          </InlineAlert>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={
                copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
              onClick={handleCopy}
            >
              {copied ? "Copied Sanitized Prompt" : "Copy Sanitized Prompt"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
