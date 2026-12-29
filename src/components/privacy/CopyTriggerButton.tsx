"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { sanitizeForExport } from "@/lib/redaction-guard";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

export interface CopyTriggerButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
}

export function CopyTriggerButton({
  text,
  label = "Copy Safe Output",
  copiedLabel = "Copied",
  variant = "outline",
  size = "sm",
  disabled = false,
}: CopyTriggerButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!text || disabled) return;
    try {
      const safeText = sanitizeForExport(text);
      await navigator.clipboard.writeText(safeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <Button
      type="button"
      variant={copied ? "secondary" : variant}
      size={size}
      disabled={disabled || !text}
      leftIcon={
        copied ? (
          <Check className="h-3.5 w-3.5 text-success-400" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )
      }
      onClick={handleCopy}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
