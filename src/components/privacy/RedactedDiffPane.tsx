import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ENTITY_META_MAP,
  type RedactionSegment,
} from "@/data/privacy-workbench";
import { Badge, Card } from "@/components/ui";
import { TrustStatusBadge } from "@/components/scanners/shared";
import { CopyTriggerButton } from "./CopyTriggerButton";

export interface RedactedDiffPaneProps {
  segments: RedactionSegment[];
  safeExportText: string;
  exposedCount: number;
  unscannedNote: string | null;
}

export function RedactedDiffPane({
  segments,
  safeExportText,
  exposedCount,
  unscannedNote,
}: RedactedDiffPaneProps) {
  return (
    <Card
      variant="default"
      padding="none"
      className="flex h-full flex-col overflow-hidden border-border-default"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-text-primary">
            Redacted Output Preview
          </h2>
          {exposedCount > 0 ? (
            <Badge variant="warning" size="sm" dot>
              {exposedCount} Rule(s) Unmasked
            </Badge>
          ) : (
            <Badge variant="success" size="sm" dot>
              Safe Export
            </Badge>
          )}
        </div>

        <CopyTriggerButton text={safeExportText} label="Copy Redacted" />
      </div>

      {/* Explicit unverified/not scanned document indicator */}
      {unscannedNote && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warning/40 bg-warning-soft/30 px-5 py-2.5 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-warning-400" aria-hidden="true" />
            {unscannedNote}
          </span>
          <TrustStatusBadge status="unknown" customLabel="Unknown / Not Scanned" />
        </div>
      )}

      {/* Highlighted Entity Output */}
      <div className="flex-1 bg-bg-void/90 p-5">
        {segments.length === 0 ? (
          <p className="py-12 text-center text-xs text-text-muted">
            Paste text or select a fixture on the left to inspect highlighted redaction tags.
          </p>
        ) : (
          <div className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-border-subtle bg-bg-elevated p-4 font-mono text-xs leading-7 text-text-secondary">
            {segments.map((seg, idx) => {
              if (seg.type === "text" || !seg.entity) {
                return <span key={idx}>{seg.text}</span>;
              }
              const meta = ENTITY_META_MAP[seg.entity];
              return (
                <span
                  key={idx}
                  title={`${meta.categoryLabel}: ${meta.label}`}
                  className={cn(
                    "mx-0.5 inline-flex items-center rounded px-1.5 py-0.5 font-semibold",
                    seg.masked ? meta.tokenClass : "redact-pill-exposed"
                  )}
                >
                  {seg.text}
                </span>
              );
            })}
          </div>
        )}

        {/* Color legend */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <span className="redaction-token-pii rounded px-2 py-0.5">PII (Email/Phone/Addr)</span>
          <span className="redaction-token-apikey rounded px-2 py-0.5">API Key</span>
          <span className="redaction-token-credential rounded px-2 py-0.5">Credential</span>
        </div>
      </div>
    </Card>
  );
}
