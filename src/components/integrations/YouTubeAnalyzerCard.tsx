"use client";

import * as React from "react";
import { PlaySquare, RotateCcw, Search } from "lucide-react";
import {
  analyzeYouTubeUrl,
  type ConnectorStatusItem,
  type YouTubeAnalyzeResponse,
} from "@/lib/api";
import {
  Badge,
  Button,
  Card,
  InlineAlert,
  Input,
  Textarea,
} from "@/components/ui";

export interface YouTubeAnalyzerCardProps {
  status: ConnectorStatusItem;
  busy?: boolean;
  onDisconnect: () => void;
}

export function YouTubeAnalyzerCard({
  status,
  busy = false,
  onDisconnect,
}: YouTubeAnalyzerCardProps) {
  const [url, setUrl] = React.useState("");
  const [manualDescription, setManualDescription] = React.useState("");
  const [analyzing, setAnalyzing] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<YouTubeAnalyzeResponse | null>(
    null
  );

  const badgeLabel = !status.enabled
    ? "Disconnected"
    : status.configured
      ? "Configured"
      : "Offline / Manual Fallback";

  const badgeVariant = !status.enabled
    ? "danger"
    : status.configured
      ? "success"
      : "warning";

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const resp = await analyzeYouTubeUrl({
        url: url.trim(),
        include_description_scan: true,
        manual_description: manualDescription.trim(),
      });
      setResult(resp.data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to analyze YouTube URL."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setUrl("");
    setManualDescription("");
    setResult(null);
    setErrorMsg(null);
  };

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-purple bg-purple-soft text-purple-300">
            <PlaySquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                YouTube Link &amp; Scam Analyzer
              </h2>
              <Badge variant={badgeVariant} size="sm" dot>
                {badgeLabel}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              Inspects video links, description URL shorteners, and giveaway/crypto contact-bait cues.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={busy || !status.enabled}
            onClick={onDisconnect}
          >
            Disconnect
          </Button>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="flex flex-col gap-2.5">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="Quick Analyze YouTube URL"
        />
        <Textarea
          value={manualDescription}
          onChange={(e) => setManualDescription(e.target.value)}
          rows={2}
          placeholder="Optional: paste video description if YouTube API key is not configured..."
          aria-label="Optional manual video description"
        />
        <div>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            disabled={analyzing || !url.trim() || !status.enabled}
            leftIcon={<Search className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />}
          >
            {analyzing ? "Analyzing Video Link..." : "Quick Analyze YouTube URL"}
          </Button>
        </div>
      </form>

      {errorMsg ? (
        <InlineAlert severity="high" title="Analysis Error">
          {errorMsg}
        </InlineAlert>
      ) : null}

      {result ? (
        <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                result.risk_level === "critical" || result.risk_level === "high"
                  ? "danger"
                  : result.risk_level === "unknown"
                    ? "warning"
                    : "success"
              }
              size="sm"
            >
              Risk: {result.risk_level.toUpperCase()}
            </Badge>
            <Badge variant="cyan" size="sm">
              Confidence:{" "}
              {result.confidence_percent !== null
                ? `${Math.round(result.confidence_percent)}% (${result.confidence_band})`
                : "Unverified"}
            </Badge>
            <Badge variant="default" size="sm">
              Source: {result.metadata_source}
            </Badge>
          </div>

          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Scam Indicators ({result.scam_indicators.length})
            </span>
            <p className="mt-0.5 text-text-secondary">
              {result.scam_indicators.length > 0
                ? result.scam_indicators.join(", ")
                : "None matched (no-match ≠ safe)."}
            </p>
          </div>

          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              External Links Found ({result.external_urls.length})
            </span>
            <p className="mt-0.5 break-all font-mono text-[11px] text-text-secondary">
              {result.external_urls.length > 0
                ? result.external_urls.join(", ")
                : "None extracted."}
            </p>
          </div>

          {result.unknowns.length > 0 ? (
            <InlineAlert severity="info" title="Unknowns & Limitations">
              {result.unknowns[0]}
            </InlineAlert>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
