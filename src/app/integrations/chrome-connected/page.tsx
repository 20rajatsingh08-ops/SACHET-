"use client";

import * as React from "react";
import { CheckCircle2, Link2, Pin, Puzzle, RefreshCw, ShieldCheck } from "lucide-react";
import { Container, Section } from "@/components/layout";
import { Badge, Button, ButtonLink, Card, InlineAlert } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { issueChromeLinkToken } from "@/lib/api";
import {
  getChromeExtensionId,
  isChromeMessagingAvailable,
  linkCyberGuardExtensionSession,
  pingCyberGuardExtension,
  type ExtensionPingResult,
} from "@/lib/extension-bridge";

type SyncState = "idle" | "linking" | "synced" | "error";

export default function ChromeConnectedPage() {
  const { isAuthenticated, isHydrated } = useAuth();
  const extensionId = React.useMemo(() => getChromeExtensionId(), []);
  const chromeAvailable = React.useMemo(() => isChromeMessagingAvailable(), []);

  const [pingResult, setPingResult] = React.useState<ExtensionPingResult | null>(
    null
  );
  const [checkingPing, setCheckingPing] = React.useState(true);
  const [syncState, setSyncState] = React.useState<SyncState>("idle");
  const [syncError, setSyncError] = React.useState<string | null>(null);

  const runHandshake = React.useCallback(async () => {
    setCheckingPing(true);
    setSyncError(null);
    const ping = await pingCyberGuardExtension(extensionId);
    setPingResult(ping);
    setCheckingPing(false);

    if (
      ping.installed &&
      isHydrated &&
      isAuthenticated &&
      extensionId &&
      chromeAvailable
    ) {
      setSyncState("linking");
      try {
        const resp = await issueChromeLinkToken(24);
        const linked = await linkCyberGuardExtensionSession(
          resp.data.token,
          extensionId
        );
        if (linked) {
          setSyncState("synced");
        } else {
          setSyncState("error");
          setSyncError(
            "Extension did not confirm session handoff. Ensure the extension is enabled and retry."
          );
        }
      } catch (err) {
        setSyncState("error");
        setSyncError(
          err instanceof Error
            ? err.message
            : "Unable to issue extension link token."
        );
      }
    }
  }, [chromeAvailable, extensionId, isAuthenticated, isHydrated]);

  React.useEffect(() => {
    if (!isHydrated) return;
    void runHandshake();
  }, [isHydrated, runHandshake]);

  const missingExtensionConfig = !chromeAvailable || !extensionId;

  return (
    <Section spacing="md" surface="base">
      <Container size="lg">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Badge variant="cyan" size="sm" dot>
              Chrome Companion Setup
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary">
              SACHET Extension Onboarding
            </h1>
            <p className="max-w-2xl text-sm text-text-secondary">
              Connect your Manifest V3 companion using a short-lived, revocable
              session token — no manual API keys or password re-entry required.
            </p>
          </div>

          {missingExtensionConfig ? (
            <InlineAlert
              severity="medium"
              title="Browser Bridge Not Detected"
            >
              {!chromeAvailable
                ? "Open this page in Google Chrome with the SACHET extension installed to complete automatic linking."
                : "NEXT_PUBLIC_CHROME_EXTENSION_ID is not configured yet. Set your unpacked or store extension ID in .env.local to enable auto-detection."}
            </InlineAlert>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Step 1: Extension Installed */}
            <Card variant="elevated" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <Badge
                  variant={
                    checkingPing
                      ? "default"
                      : pingResult?.installed
                        ? "success"
                        : "warning"
                  }
                  size="sm"
                  dot
                >
                  {checkingPing
                    ? "Checking..."
                    : pingResult?.installed
                      ? `Installed${pingResult.version ? ` v${pingResult.version}` : ""}`
                      : "Not Detected"}
                </Badge>
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  1. Extension Installed
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Verifies the Manifest V3 service worker is active using minimal{" "}
                  <code>activeTab</code> &amp; <code>storage</code> permissions.
                </p>
              </div>
            </Card>

            {/* Step 2: Pin to Toolbar */}
            <Card variant="elevated" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-purple bg-purple-soft text-purple-300">
                  <Pin className="h-4 w-4" aria-hidden="true" />
                </span>
                <Badge variant="default" size="sm">
                  Quick Tip
                </Badge>
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  2. Pin to Toolbar
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Click the Chrome{" "}
                  <Puzzle
                    className="mx-0.5 inline h-3.5 w-3.5 text-cyan-300"
                    aria-hidden="true"
                  />{" "}
                  Extensions puzzle icon, then click{" "}
                  <Pin
                    className="mx-0.5 inline h-3.5 w-3.5 text-cyan-300"
                    aria-hidden="true"
                  />{" "}
                  <strong>Pin</strong> next to <strong>SACHET</strong>.
                </p>
              </div>
            </Card>

            {/* Step 3: Auto-Link Dashboard */}
            <Card variant="elevated" padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-cyan bg-cyan-soft text-cyan-300">
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <Badge
                  variant={
                    syncState === "synced"
                      ? "success"
                      : syncState === "error"
                        ? "danger"
                        : "default"
                  }
                  size="sm"
                  dot
                >
                  {syncState === "synced"
                    ? "Connected & Synced"
                    : syncState === "linking"
                      ? "Syncing..."
                      : syncState === "error"
                        ? "Sync Failed"
                        : isAuthenticated
                          ? "Ready to Sync"
                          : "Sign In Required"}
                </Badge>
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  3. Auto-Link Dashboard
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Issues a scoped 24-hour <code>extension:scan</code> token and
                  syncs your companion automatically.
                </p>
              </div>

              <div className="mt-auto pt-2">
                {!isAuthenticated ? (
                  <ButtonLink
                    href="/login?next=/integrations/chrome-connected"
                    variant="primary"
                    size="sm"
                    className="w-full justify-center"
                  >
                    Sign In to Sync
                  </ButtonLink>
                ) : syncState === "synced" ? (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-cyan-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Connected &amp; Synced</span>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    isLoading={syncState === "linking" || checkingPing}
                    onClick={() => void runHandshake()}
                    leftIcon={
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    className="w-full justify-center"
                  >
                    Retry Auto-Link
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {syncError ? (
            <InlineAlert severity="critical" title="Session Handoff Error">
              {syncError}
            </InlineAlert>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/integrations" variant="primary" size="md">
              Go to Integrations Hub
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="ghost" size="md">
              Open Dashboard
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
