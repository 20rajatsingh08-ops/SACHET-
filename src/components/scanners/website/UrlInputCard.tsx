"use client";

import { Link2, Lock, RotateCcw, ScanSearch, Sparkles, X } from "lucide-react";
import { WEBSITE_SAMPLES, normalizeUrlPreview } from "@/data/website-scanner";
import { Badge, Button, Card, Input } from "@/components/ui";

export interface UrlInputCardProps {
  value: string;
  isRunning: boolean;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

export function UrlInputCard({
  value,
  isRunning,
  onChange,
  onSubmit,
  onClear,
}: UrlInputCardProps) {
  const preview = normalizeUrlPreview(value);
  const canSubmit = !isRunning && value.trim().length > 0;

  return (
    <Card variant="glass" padding="md" className="border-border-default shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Inspect URL &amp; Domain Lineage
          </h2>
          <p className="text-xs text-text-muted">
            Paste any link to preview normalization, redirects, RDAP age, and lookalike cues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WEBSITE_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isRunning}
              onClick={() => onChange(sample.url)}
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-1 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition-colors hover:border-border-cyan hover:bg-cyan-softer focus-ring cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) onSubmit();
        }}
        className="mt-4 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Target Website URL"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/path"
            disabled={isRunning}
            inputSize="lg"
            leftIcon={<Link2 className="h-4 w-4" />}
            rightElement={
              value && !isRunning ? (
                <button
                  type="button"
                  onClick={onClear}
                  aria-label="Clear URL"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
            wrapperClassName="flex-1"
          />

          <div className="flex items-center gap-2">
            {value && (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                onClick={onClear}
                disabled={isRunning}
              >
                Clear
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isRunning}
              disabled={!canSubmit}
              leftIcon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
            >
              {isRunning ? "Scanning..." : "Scan Website"}
            </Button>
          </div>
        </div>

        {/* Live Normalization Preview */}
        {preview && (
          <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-elevated p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
                Normalized URL Preview
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant={preview.protocol === "HTTPS" ? "cyan" : "warning"}
                  size="sm"
                >
                  {preview.protocol}
                </Badge>
                <Badge variant="default" size="sm">
                  Host: {preview.host}
                </Badge>
                {preview.hadRedactions && (
                  <Badge variant="purple" size="sm" icon={<Lock className="h-3 w-3" />}>
                    Token Masked
                  </Badge>
                )}
              </div>
            </div>
            <p className="truncate font-mono text-xs text-cyan-300">
              {preview.normalized}
            </p>
          </div>
        )}
      </form>
    </Card>
  );
}
