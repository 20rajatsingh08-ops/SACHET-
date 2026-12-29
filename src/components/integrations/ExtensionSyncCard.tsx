"use client";

import * as React from "react";
import { CheckCircle2, Link2, Lock, Radio, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  checkExtensionUrl,
  type ExtensionUrlCheckResponse,
} from "@/lib/api/extension";
import { Badge, Button, Card, Input, Toggle } from "@/components/ui";
import { TrustStatusBadge } from "@/components/scanners/shared";

const RISK_CLASSES = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  unknown: "trust-status-unknown",
};

export interface ExtensionSyncCardProps {
  connected: boolean;
  lastHeartbeat: string;
  autoUrlCheck: boolean;
  historySync: boolean;
  onToggleAutoUrlCheck: (next: boolean) => void;
  onToggleHistorySync: (next: boolean) => void;
}

export function ExtensionSyncCard({
  connected,
  lastHeartbeat,
  autoUrlCheck,
  historySync,
  onToggleAutoUrlCheck,
  onToggleHistorySync,
}: ExtensionSyncCardProps) {
  const [testUrl, setTestUrl] = React.useState(
    "https://micros0ft-verify-auth.example/login?token=demo_tok_99"
  );
  const [checking, setChecking] = React.useState(false);
  const [checkResult, setCheckResult] =
    React.useState<ExtensionUrlCheckResponse | null>(null);
  const [checkError, setCheckError] = React.useState<string | null>(null);

  const handleTestCheck = async () => {
    if (!testUrl.trim()) return;
    setChecking(true);
    setCheckError(null);
    try {
      const response = await checkExtensionUrl(testUrl);
      setCheckResult(response.data);
    } catch (err) {
      setCheckError(
        err instanceof Error ? err.message : "URL check bridge request failed."
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <Card variant="default" padding="md" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">
              Extension Bridge Sync &amp; Live Test
            </h2>
            <Badge
              variant={connected ? "success" : "default"}
              size="sm"
              dot
              pulse={connected}
            >
              {connected ? "Bridge Ready" : "Paused"}
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-muted">
            <span className="inline-flex items-center gap-1">
              <Radio className="h-3 w-3 text-cyan-300" aria-hidden="true" />
              Heartbeat: {lastHeartbeat}
            </span>
          </p>
        </div>

        <Badge
          variant="cyan"
          size="sm"
          icon={<Lock className="h-3 w-3" aria-hidden="true" />}
        >
          No passwords or form values collected
        </Badge>
      </div>

      {/* Sync Toggles */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-4">
          <Toggle
            checked={autoUrlCheck}
            disabled={!connected}
            onChange={onToggleAutoUrlCheck}
            label="Auto URL Check"
            description="Screen navigated hostnames via POST /api/v1/extension/check-url."
            tone="cyan"
          />
        </div>
        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-4">
          <Toggle
            checked={historySync}
            disabled={!connected}
            onChange={onToggleHistorySync}
            label="Masked History Sync"
            description="Sync flagged URL metadata (query secrets stripped) to /history."
            tone="purple"
          />
        </div>
      </div>

      {/* One-Click Test URL Check Trigger */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary">
            <ShieldCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            Test URL Check (POST /api/v1/extension/check-url)
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            aria-label="Test URL for extension bridge check"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            leftIcon={<Link2 className="h-4 w-4" />}
            wrapperClassName="flex-1"
            inputSize="sm"
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={checking}
            disabled={!testUrl.trim()}
            onClick={handleTestCheck}
          >
            Test URL Check
          </Button>
        </div>

        {checkError && (
          <p role="alert" className="text-xs text-danger-400">
            {checkError}
          </p>
        )}

        {checkResult && (
          <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-1 p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                  RISK_CLASSES[checkResult.riskLevel]
                )}
              >
                Risk: {checkResult.riskLevel}
              </span>
              <span className="confidence-pill inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider">
                {checkResult.confidencePercent !== null
                  ? `Conf: ${checkResult.confidencePercent}%`
                  : "Conf: Unverified"}
              </span>
              <TrustStatusBadge status={checkResult.trustStatus} />
              <CheckCircle2 className="ml-auto h-4 w-4 text-success-400" aria-hidden="true" />
            </div>
            <p className="truncate font-mono text-[11px] text-cyan-300">
              {checkResult.normalizedUrl}
            </p>
            <p className="text-text-secondary">{checkResult.verdict}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
