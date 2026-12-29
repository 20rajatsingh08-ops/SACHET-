"use client";

import * as React from "react";
import { Lock, RotateCcw, Search, Share2 } from "lucide-react";
import {
  submitSocialShare,
  type ConnectorStatusItem,
  type SocialSharePlatform,
  type SocialShareResponse,
} from "@/lib/api";
import {
  Badge,
  Button,
  Card,
  InlineAlert,
  Input,
  Textarea,
} from "@/components/ui";

export interface SocialShareCardProps {
  instagramStatus?: ConnectorStatusItem;
  facebookStatus?: ConnectorStatusItem;
  onScanComplete?: () => void;
}

const RISK_VARIANT: Record<
  SocialShareResponse["risk_level"],
  "danger" | "warning" | "cyan" | "success" | "default"
> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "success",
  unknown: "default",
};

export function SocialShareCard({
  instagramStatus,
  facebookStatus,
  onScanComplete,
}: SocialShareCardProps) {
  const [platform, setPlatform] =
    React.useState<SocialSharePlatform>("instagram");
  const [sharedUrl, setSharedUrl] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [senderHandle, setSenderHandle] = React.useState("");
  const [mediaRef, setMediaRef] = React.useState("");
  const [scanning, setScanning] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<SocialShareResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sharedUrl.trim() && !caption.trim() && !mediaRef.trim()) return;
    setScanning(true);
    setErrorMsg(null);
    try {
      const resp = await submitSocialShare({
        platform,
        shared_url: sharedUrl.trim(),
        caption: caption.trim(),
        sender_handle: senderHandle.trim(),
        media_refs: mediaRef.trim() ? [mediaRef.trim()] : [],
        consent_verified: true,
      });
      setResult(resp.data);
      onScanComplete?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to analyze shared post."
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-purple bg-purple-soft text-purple-300">
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                Social Media Share-to-Check
              </h2>
              <Badge variant="success" size="sm" dot>
                No Private DMs · No Scraping
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              Inspect user-shared post URLs, captions, or screenshot references
              across Instagram ({instagramStatus?.enabled ? "Ready" : "Off"}) &amp;
              Facebook ({facebookStatus?.enabled ? "Ready" : "Off"}).
            </p>
          </div>
        </div>
      </div>

      <InlineAlert severity="info" title="Share-to-Check Boundary">
        <span className="inline-flex items-start gap-1.5">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Strictly share-to-check: private DMs, account credentials, and
            automated profile scraping are never used.
          </span>
        </span>
      </InlineAlert>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-secondary">
            Platform:
          </span>
          {(
            [
              ["instagram", "Instagram"],
              ["facebook", "Facebook"],
              ["other_social", "Other"],
            ] as const
          ).map(([plat, label]) => (
            <Button
              key={plat}
              type="button"
              size="sm"
              variant={platform === plat ? "primary" : "outline"}
              onClick={() => setPlatform(plat)}
            >
              {label}
            </Button>
          ))}
        </div>

        <Input
          label="Shared Post or Profile URL"
          placeholder="https://instagram.com/p/..."
          value={sharedUrl}
          onChange={(e) => setSharedUrl(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Handle / Account (Optional)"
            placeholder="@account_name"
            value={senderHandle}
            onChange={(e) => setSenderHandle(e.target.value)}
          />
          <Input
            label="Screenshot / Media Ref (Optional)"
            placeholder="s3://uploads/screenshot.png"
            value={mediaRef}
            onChange={(e) => setMediaRef(e.target.value)}
          />
        </div>

        <Textarea
          label="Post Caption or Text (Optional)"
          placeholder="Paste shared caption or giveaway claim text..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={2}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={scanning}
            disabled={!sharedUrl.trim() && !caption.trim() && !mediaRef.trim()}
            leftIcon={<Search className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Analyze Shared Item
          </Button>
          {sharedUrl || caption || mediaRef || result ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSharedUrl("");
                setCaption("");
                setSenderHandle("");
                setMediaRef("");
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
        <InlineAlert severity="critical" title="Share Check Failed">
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
            <Badge variant="default" size="sm">
              Workflow: {result.workflow_used}
            </Badge>
          </div>

          {result.correlation_hits.matched_platforms.length > 0 ? (
            <div className="rounded-lg border border-border-cyan bg-cyan-soft p-2 text-xs text-text-primary">
              Cross-Channel Match:{" "}
              {result.correlation_hits.matched_platforms.join(", ")} (possible
              relationship, not confirmed campaign)
            </div>
          ) : null}

          {result.unknowns.length > 0 ? (
            <p className="text-[11px] text-text-muted">
              {result.unknowns.join(" ")}
            </p>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
