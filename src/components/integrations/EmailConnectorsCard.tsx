"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Mail,
  RotateCcw,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  parseRawEml,
  startEmailOAuth,
  updateConnectorPermissions,
  type ConnectorStatusItem,
  type EmailProvider,
  type ParseEmlResponse,
} from "@/lib/api";
import {
  Badge,
  Button,
  Card,
  InlineAlert,
  Textarea,
  Toggle,
} from "@/components/ui";

export interface EmailConnectorsCardProps {
  gmailStatus?: ConnectorStatusItem;
  outlookStatus?: ConnectorStatusItem;
  busy?: boolean;
  onDisconnect: (provider: EmailProvider) => void;
}

const RISK_BADGE_VARIANT: Record<
  ParseEmlResponse["risk_level"],
  "danger" | "warning" | "cyan" | "success" | "default"
> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "success",
  unknown: "default",
};

export function EmailConnectorsCard({
  gmailStatus,
  outlookStatus,
  busy = false,
  onDisconnect,
}: EmailConnectorsCardProps) {
  const [selectedProvider, setSelectedProvider] =
    React.useState<EmailProvider>("gmail");
  const [readMetadata, setReadMetadata] = React.useState(true);
  const [readHeaders, setReadHeaders] = React.useState(true);
  const [oauthNotice, setOauthNotice] = React.useState<string | null>(null);
  const [oauthUrl, setOauthUrl] = React.useState<string | null>(null);
  const [oauthBusy, setOauthBusy] = React.useState(false);
  const [scopeBusy, setScopeBusy] = React.useState(false);
  const [showEmlScanner, setShowEmlScanner] = React.useState(false);
  const [rawEml, setRawEml] = React.useState("");
  const [scanningEml, setScanningEml] = React.useState(false);
  const [emlError, setEmlError] = React.useState<string | null>(null);
  const [emlResult, setEmlResult] = React.useState<ParseEmlResponse | null>(
    null
  );

  const renderProviderRow = (
    provider: EmailProvider,
    label: string,
    status?: ConnectorStatusItem
  ) => {
    const enabled = status?.enabled ?? true;
    const configured = status?.configured ?? false;
    const badgeLabel = !enabled
      ? "Disconnected"
      : configured
        ? "Configured"
        : "OAuth Setup Required";
    const badgeVariant = !enabled
      ? "danger"
      : configured
        ? "success"
        : "warning";

    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-surface p-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-text-primary">
              {label}
            </span>
            <Badge variant={badgeVariant} size="sm" dot>
              {badgeLabel}
            </Badge>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
            <Clock className="h-3 w-3 text-cyan-400" aria-hidden="true" />
            Token TTL: 1h encrypted &amp; auto-expiring
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy || oauthBusy}
            onClick={() => handleConnectOAuth(provider)}
          >
            Connect {label}
          </Button>
          {enabled ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => onDisconnect(provider)}
            >
              Disconnect
            </Button>
          ) : null}
        </div>
      </div>
    );
  };

  const handleConnectOAuth = async (provider: EmailProvider) => {
    setOauthBusy(true);
    setOauthNotice(null);
    setOauthUrl(null);
    try {
      const resp = await startEmailOAuth(provider);
      if (resp.data.configured && resp.data.authorization_url) {
        setOauthUrl(resp.data.authorization_url);
        setOauthNotice(
          `Read-only OAuth flow ready for ${provider.toUpperCase()}.`
        );
      } else {
        setOauthNotice(
          resp.data.detail ??
            "OAuth client ID is not configured; use the .eml header scanner below."
        );
      }
    } catch (err) {
      setOauthNotice(
        err instanceof Error ? err.message : "Failed to initialize OAuth."
      );
    } finally {
      setOauthBusy(false);
    }
  };

  const handleScopeChange = async (
    key: "email.read_metadata" | "email.read_headers",
    next: boolean
  ) => {
    const nextMetadata = key === "email.read_metadata" ? next : readMetadata;
    const nextHeaders = key === "email.read_headers" ? next : readHeaders;
    setReadMetadata(nextMetadata);
    setReadHeaders(nextHeaders);
    setScopeBusy(true);
    try {
      await updateConnectorPermissions(selectedProvider, {
        "email.read_metadata": nextMetadata,
        "email.read_headers": nextHeaders,
      });
    } catch {
      // Keep local toggle state resilient in offline/mock preview.
    } finally {
      setScopeBusy(false);
    }
  };

  const handleScanEml = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawEml.trim()) return;
    setScanningEml(true);
    setEmlError(null);
    try {
      const resp = await parseRawEml({
        raw_eml: rawEml,
        platform: selectedProvider,
      });
      setEmlResult(resp.data);
    } catch (err) {
      setEmlError(
        err instanceof Error ? err.message : "Unable to parse .eml payload."
      );
    } finally {
      setScanningEml(false);
    }
  };

  return (
    <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
            <Mail className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Gmail &amp; Outlook Connectors
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Read-only OAuth with encrypted vault storage or offline{" "}
              <code>.eml</code> header inspection.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {renderProviderRow("gmail", "Gmail", gmailStatus)}
        {renderProviderRow("outlook", "Outlook", outlookStatus)}
      </div>

      {oauthNotice ? (
        <InlineAlert severity="info" title="OAuth Status">
          <div className="flex flex-col gap-1.5">
            <span>{oauthNotice}</span>
            {oauthUrl ? (
              <a
                href={oauthUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-cyan-300 underline"
              >
                Continue to Provider Consent
              </a>
            ) : null}
          </div>
        </InlineAlert>
      ) : null}

      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 sm:grid-cols-2">
        <Toggle
          checked={readMetadata}
          disabled={scopeBusy}
          onChange={(next) => handleScopeChange("email.read_metadata", next)}
          label="read_metadata"
          description="Sender, subject, and timestamps only"
          tone="cyan"
        />
        <Toggle
          checked={readHeaders}
          disabled={scopeBusy}
          onChange={(next) => handleScopeChange("email.read_headers", next)}
          label="read_headers"
          description="SPF, DKIM, DMARC & Reply-To headers"
          tone="cyan"
        />
      </div>

      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowEmlScanner((prev) => !prev)}
          aria-expanded={showEmlScanner}
          rightIcon={
            showEmlScanner ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )
          }
          className="-ml-2 text-xs"
        >
          {showEmlScanner
            ? "Hide Raw .eml / Headers Scanner"
            : "Paste Raw .eml / Headers"}
        </Button>

        {showEmlScanner ? (
          <form
            onSubmit={handleScanEml}
            className="mt-2 flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-surface p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-text-secondary">
                Provider Context:
              </span>
              {(["gmail", "outlook"] as const).map((prov) => (
                <Button
                  key={prov}
                  type="button"
                  size="sm"
                  variant={selectedProvider === prov ? "primary" : "outline"}
                  onClick={() => setSelectedProvider(prov)}
                >
                  {prov === "gmail" ? "Gmail" : "Outlook"}
                </Button>
              ))}
            </div>

            <Textarea
              label="Raw .eml or Email Headers"
              placeholder="Paste raw email headers (From, Reply-To, Authentication-Results) and body..."
              value={rawEml}
              onChange={(e) => setRawEml(e.target.value)}
              rows={5}
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={scanningEml}
                disabled={!rawEml.trim()}
                leftIcon={<Search className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Scan .eml Headers
              </Button>
              {rawEml || emlResult ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setRawEml("");
                    setEmlResult(null);
                    setEmlError(null);
                  }}
                  leftIcon={
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  Reset
                </Button>
              ) : null}
            </div>

            {emlError ? (
              <InlineAlert severity="critical" title="Scan Error">
                {emlError}
              </InlineAlert>
            ) : null}

            {emlResult ? (
              <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-elevated p-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={RISK_BADGE_VARIANT[emlResult.risk_level]}
                    size="sm"
                    dot
                  >
                    Risk: {emlResult.risk_level.toUpperCase()}
                  </Badge>
                  <Badge variant="cyan" size="sm">
                    Confidence:{" "}
                    {emlResult.confidence_percent !== null
                      ? `${emlResult.confidence_percent}% (${emlResult.confidence_band})`
                      : emlResult.confidence_band}
                  </Badge>
                </div>

                <div className="rounded-lg border border-border-subtle bg-bg-surface p-2.5">
                  <div className="flex items-center gap-1.5 font-semibold text-text-primary">
                    <ShieldAlert
                      className="h-3.5 w-3.5 text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>
                      SPF / DKIM / DMARC — Evidence Only (Not Proof of Safety)
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                    <Badge variant="default" size="sm">
                      SPF: {emlResult.auth_evidence.spf}
                    </Badge>
                    <Badge variant="default" size="sm">
                      DKIM: {emlResult.auth_evidence.dkim}
                    </Badge>
                    <Badge variant="default" size="sm">
                      DMARC: {emlResult.auth_evidence.dmarc}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-text-muted">
                    {emlResult.auth_evidence.note}
                  </p>
                </div>

                {emlResult.impersonation_hints.length > 0 ? (
                  <div>
                    <p className="font-medium text-text-primary">
                      Identity / Header Hints
                    </p>
                    <ul className="mt-1 list-disc pl-4 text-text-secondary">
                      {emlResult.impersonation_hints.map((hint) => (
                        <li key={hint}>{hint}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {emlResult.unknowns.length > 0 ? (
                  <p className="text-[11px] text-text-muted">
                    Unknowns: {emlResult.unknowns.join(" ")}
                  </p>
                ) : null}
              </div>
            ) : null}
          </form>
        ) : null}
      </div>
    </Card>
  );
}
