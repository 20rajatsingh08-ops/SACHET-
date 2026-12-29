"use client";

import * as React from "react";
import { EyeOff, ShieldCheck } from "lucide-react";
import { sanitizeForExport } from "@/lib/redaction-guard";
import { Badge, Card } from "@/components/ui";

export interface RedactionDiffEntry {
  id: string;
  category: string;
  maskedPreview: string;
  replacementToken: string;
}

export interface RedactionDiffViewProps {
  targetPreview: string;
  entries?: RedactionDiffEntry[];
  className?: string;
}

export function RedactionDiffView({
  targetPreview,
  entries,
  className,
}: RedactionDiffViewProps) {
  const safePreview = React.useMemo(
    () => sanitizeForExport(targetPreview),
    [targetPreview]
  );

  const resolvedEntries = React.useMemo<RedactionDiffEntry[]>(() => {
    if (entries && entries.length > 0) {
      return entries.map((e) => ({
        ...e,
        maskedPreview: sanitizeForExport(e.maskedPreview),
      }));
    }
    if (safePreview.includes("[REDACTED")) {
      return [
        {
          id: "red-auto-1",
          category: "Sensitive Parameter / Secret",
          maskedPreview: "token=*** (masked locally)",
          replacementToken: "[REDACTED]",
        },
      ];
    }
    return [];
  }, [entries, safePreview]);

  return (
    <Card
      variant="default"
      padding="md"
      className={className ? `flex flex-col gap-3 ${className}` : "flex flex-col gap-3"}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <EyeOff className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <h2 className="text-base font-semibold text-text-primary">
            Redaction Diff Inspector
          </h2>
        </div>
        <Badge variant="success" size="sm">
          <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
          Zero raw secrets stored or copied
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Redacted Tokens Detected
          </span>
          {resolvedEntries.length === 0 ? (
            <p className="mt-2 text-xs text-text-secondary">
              No raw secrets or PII tokens detected in target preview.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-1.5">
              {resolvedEntries.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-surface px-2.5 py-1.5 text-xs"
                >
                  <span className="text-text-secondary">
                    {item.category}:{" "}
                    <code className="font-mono text-warning-400">
                      {item.maskedPreview}
                    </code>
                  </span>
                  <code className="font-mono text-cyan-300">
                    → {item.replacementToken}
                  </code>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Safe Sanitized Output
          </span>
          <pre className="mt-2 whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-text-primary">
            {safePreview}
          </pre>
        </div>
      </div>
    </Card>
  );
}
