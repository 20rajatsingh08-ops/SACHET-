"use client";

import * as React from "react";
import {
  Check,
  Chrome,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Unlink,
  X,
} from "lucide-react";
import { issueChromeLinkToken, revokeChromeLinkToken } from "@/lib/api";
import {
  getChromeExtensionId,
  linkCyberGuardExtensionSession,
  pingCyberGuardExtension,
  unlinkCyberGuardExtensionSession,
  type ExtensionPingResult,
} from "@/lib/extension-bridge";
import { Badge, Button, Card, InlineAlert } from "@/components/ui";

export function ChromeExtensionCard() {
  const extensionId = React.useMemo(() => getChromeExtensionId(), []);
  const chromeStoreUrl =
    process.env.NEXT_PUBLIC_CHROME_STORE_URL?.trim() || "";

  const [ping, setPing] = React.useState<ExtensionPingResult | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [actionBusy, setActionBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [showDevModal, setShowDevModal] = React.useState(false);
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  const refreshPing = React.useCallback(async () => {
    setChecking(true);
    setErrorMsg(null);
    const res = await pingCyberGuardExtension(extensionId);
    setPing(res);
    setChecking(false);
  }, [extensionId]);

  React.useEffect(() => {
    void refreshPing();
  }, [refreshPing]);

  React.useEffect(() => {
    if (!showDevModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDevModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showDevModal]);

  const handleAddToChrome = () => {
    if (chromeStoreUrl) {
      window.open(chromeStoreUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setShowDevModal(true);
  };

  const handleCopyExtensionsUrl = async () => {
    try {
      await navigator.clipboard.writeText("chrome://extensions");
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleConnectAndSync = async () => {
    setActionBusy(true);
    setErrorMsg(null);
    try {
      const resp = await issueChromeLinkToken(24);
      const linked = await linkCyberGuardExtensionSession(
        resp.data.token,
        extensionId
      );
      if (!linked) {
        setErrorMsg(
          "Extension did not confirm session link. Ensure the extension is enabled and retry."
        );
      }
      await refreshPing();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to issue extension link token."
      );
    } finally {
      setActionBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setActionBusy(true);
    setErrorMsg(null);
    try {
      await Promise.allSettled([
        unlinkCyberGuardExtensionSession(extensionId),
        revokeChromeLinkToken(),
      ]);
      await refreshPing();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to disconnect extension."
      );
    } finally {
      setActionBusy(false);
    }
  };

  const isInstalled = Boolean(ping?.installed);
  const isConnected = Boolean(ping?.installed && ping?.connected);

  return (
    <>
      <Card variant="elevated" padding="md" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div className="flex items-start gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
              <Chrome className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-text-primary">
                  Chrome Extension
                </h2>
                {checking ? (
                  <Badge variant="default" size="sm" dot>
                    Checking...
                  </Badge>
                ) : isConnected ? (
                  <Badge variant="success" size="sm" dot>
                    Connected{ping?.version ? ` · v${ping.version}` : ""}
                  </Badge>
                ) : isInstalled ? (
                  <Badge variant="warning" size="sm" dot>
                    Installed (Not Linked)
                    {ping?.version ? ` · v${ping.version}` : ""}
                  </Badge>
                ) : (
                  <Badge variant="default" size="sm" dot>
                    Not Installed
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-text-secondary">
                Manifest V3 companion for lookalike domain warnings and instant
                URL checks with minimum permissions (<code>activeTab</code>,{" "}
                <code>storage</code>).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!checking && !isInstalled ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleAddToChrome}
                rightIcon={
                  chromeStoreUrl ? (
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : undefined
                }
              >
                Add to Chrome
              </Button>
            ) : null}

            {!checking && isInstalled && !isConnected ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={actionBusy}
                onClick={() => void handleConnectAndSync()}
                leftIcon={<Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Connect &amp; Sync
              </Button>
            ) : null}

            {!checking && isConnected ? (
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={actionBusy}
                onClick={() => void handleDisconnect()}
                leftIcon={<Unlink className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Disconnect
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={checking || actionBusy}
              onClick={() => void refreshPing()}
              aria-label="Re-check Chrome extension status"
              leftIcon={
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              }
            >
              Refresh
            </Button>
          </div>
        </div>

        {errorMsg ? (
          <InlineAlert severity="critical" title="Extension Sync Error">
            {errorMsg}
          </InlineAlert>
        ) : null}

        <div className="rounded-xl border border-border-subtle bg-surface-1/70 px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary sm:hidden">
          Chrome extensions are only installable on desktop browsers. Open this
          page on desktop Chrome to install and link the companion extension.
        </div>

        {!extensionId ? (
          <p className="text-xs text-text-muted">
            Set <code>NEXT_PUBLIC_CHROME_EXTENSION_ID</code> in{" "}
            <code>.env.local</code> to enable automatic extension detection.
          </p>
        ) : null}
      </Card>

      {showDevModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chrome-dev-modal-title"
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-surface-overlay p-4 backdrop-blur-sm"
        >
          <Card
            variant="elevated"
            padding="lg"
            className="flex max-h-[85dvh] w-full max-w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto border-border-cyan"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="chrome-dev-modal-title"
                  className="text-base font-semibold text-text-primary"
                >
                  Load SACHET Extension (Local Dev)
                </h3>
                <p className="mt-1 text-xs text-text-secondary">
                  <code>NEXT_PUBLIC_CHROME_STORE_URL</code> is not set. Follow
                  these 2 steps to load the local unpacked build:
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowDevModal(false)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-text-muted hover:text-text-primary focus-ring sm:h-8 sm:w-8"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="flex list-decimal flex-col gap-3 pl-5 text-xs text-text-secondary">
              <li>
                Open{" "}
                <code className="text-cyan-300">chrome://extensions</code> and
                enable <strong>Developer mode</strong>.
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCopyExtensionsUrl()}
                    leftIcon={
                      copiedUrl ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )
                    }
                  >
                    {copiedUrl
                      ? "Copied chrome://extensions"
                      : "Copy chrome://extensions"}
                  </Button>
                </div>
              </li>
              <li>
                Click <strong>Load unpacked</strong> and select{" "}
                <code>cyberguard-extension/dist</code>, then return here and
                click <strong>Refresh</strong>.
              </li>
            </ol>

            <div className="flex justify-end gap-2 border-t border-border-subtle pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowDevModal(false)}
              >
                Close
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setShowDevModal(false);
                  void refreshPing();
                }}
              >
                Re-check Extension
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </>
  );
}
