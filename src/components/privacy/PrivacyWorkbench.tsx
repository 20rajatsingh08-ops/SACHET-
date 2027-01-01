"use client";

import * as React from "react";
import { Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { type PrivacyEntityKey } from "@/data/privacy-workbench";
import {
  BACKEND_API_ORIGIN,
  getActiveSupabaseAccessToken,
  liveRefreshSupabaseToken,
} from "@/lib/auth/session";
import { Badge, Button, Card, InlineAlert, Textarea } from "@/components/ui";
import {
  DropzoneCard,
  EvidenceDisclaimer,
} from "@/components/scanners/shared";
import { EntityTogglePills } from "./EntityTogglePills";
import { RedactedDiffPane } from "./RedactedDiffPane";
import { SaferPromptCard } from "./SaferPromptCard";

interface PrivacyCheckApiResponse {
  sanitizedText: string;
  entityCount: number;
  categoriesFound: string[];
  zeroRetentionConfirmed: boolean;
  unknownSections: string[];
  saferPrompt: string;
}

const ALL_ENABLED: Record<PrivacyEntityKey, boolean> = {
  email: true,
  phone: true,
  address: true,
  api_key: true,
  credential: true,
};

const EMPTY_COUNTS: Record<PrivacyEntityKey, number> = {
  email: 0,
  phone: 0,
  address: 0,
  api_key: 0,
  credential: 0,
};

export function PrivacyWorkbench() {
  const [rawText, setRawText] = React.useState("");
  const [enabled, setEnabled] =
    React.useState<Record<PrivacyEntityKey, boolean>>(ALL_ENABLED);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [unscannedNote, setUnscannedNote] = React.useState<string | null>(null);

  const [checking, setChecking] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [liveResult, setLiveResult] =
    React.useState<PrivacyCheckApiResponse | null>(null);

  const handleToggle = (key: PrivacyEntityKey) => {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFileSelect = (file: File | null) => {
    setUploadedFile(file);
    setUnscannedNote(null);
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (lower.endsWith(".txt") || lower.endsWith(".md") || lower.endsWith(".csv")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setRawText(reader.result.slice(0, 50_000));
        }
      };
      reader.readAsText(file);
    } else {
      setUnscannedNote(
        `Binary document "${file.name}" contains embedded layers/images that were not parsed locally.`
      );
    }
  };

  const handleClear = () => {
    setRawText("");
    setUploadedFile(null);
    setUnscannedNote(null);
    setLiveResult(null);
    setErrorMessage(null);
  };

  const handleRunLiveCheck = async () => {
    const content = rawText.trim();
    if (!content || checking) return;

    setChecking(true);
    setErrorMessage(null);

    const redactCategories = (Object.keys(enabled) as PrivacyEntityKey[]).filter(
      (k) => enabled[k]
    );

    let token = await getActiveSupabaseAccessToken();
    if (!token) {
      setChecking(false);
      setErrorMessage(
        "Please sign in first to run a live privacy check via the SACHET backend."
      );
      return;
    }

    try {
      const execute = (bearer: string) =>
        fetch(`${BACKEND_API_ORIGIN}/api/v1/privacy/check`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${bearer}`,
          },
          body: JSON.stringify({ content, redactCategories }),
        });

      let response = await execute(token);
      if (response.status === 401) {
        const refreshed = await liveRefreshSupabaseToken();
        if (refreshed?.accessToken) {
          token = refreshed.accessToken;
          response = await execute(token);
        }
      }

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        setErrorMessage(
          `Privacy API error ${response.status}: ${detail.slice(0, 200) || "Request failed."}`
        );
        return;
      }

      const data = (await response.json()) as PrivacyCheckApiResponse;
      setLiveResult(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Network error while contacting privacy backend."
      );
    } finally {
      setChecking(false);
    }
  };

  const counts = React.useMemo<Record<PrivacyEntityKey, number>>(() => {
    const next = { ...EMPTY_COUNTS };
    if (!liveResult) return next;
    for (const cat of liveResult.categoriesFound) {
      if (cat in next) {
        next[cat as PrivacyEntityKey] += 1;
      }
    }
    return next;
  }, [liveResult]);

  const segments = React.useMemo(() => {
    if (!liveResult) return [];
    return [
      {
        type: "text" as const,
        text: liveResult.sanitizedText,
        masked: liveResult.entityCount > 0,
      },
    ];
  }, [liveResult]);

  const unknownCombined = React.useMemo(() => {
    const notes: string[] = [];
    if (unscannedNote) notes.push(unscannedNote);
    if (liveResult?.unknownSections?.length) {
      notes.push(...liveResult.unknownSections);
    }
    return notes.length > 0 ? notes.join(" ") : null;
  }, [unscannedNote, liveResult]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="purple" size="sm" dot>
          Privacy Guardian · Live Backend Check
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          AI Privacy Guardian
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Scan prompts and documents through live{" "}
          <code className="font-mono text-xs text-cyan-300">
            POST /api/v1/privacy/check
          </code>{" "}
          to detect and redact emails, phone numbers, addresses, API keys, and
          credentials before sharing with external AI tools.
        </p>
      </div>

      {/* Controls & Entity Toggle Bar */}
      <Card variant="glass" padding="md" className="flex flex-col gap-4 border-border-default">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Select categories to redact on backend
          </span>

          <div className="flex items-center gap-2">
            {rawText && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleClear}
              >
                Clear
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!rawText.trim() || checking}
              onClick={() => void handleRunLiveCheck()}
              leftIcon={
                checking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
            >
              {checking ? "Checking..." : "Run Live Privacy Check"}
            </Button>
          </div>
        </div>

        <EntityTogglePills
          enabled={enabled}
          counts={counts}
          onToggle={handleToggle}
          onRedactAll={() => setEnabled(ALL_ENABLED)}
        />
      </Card>

      {errorMessage ? (
        <InlineAlert severity="critical" title="Privacy Check Error">
          {errorMessage}
        </InlineAlert>
      ) : null}

      {/* Side-by-Side Redaction Workbench */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Card variant="default" padding="md" className="flex-1">
            <Textarea
              label="Raw Prompt / Document Input"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste raw text containing emails, phone numbers, addresses, or API keys..."
              rows={9}
              hint="Click 'Run Live Privacy Check' to sanitize through the backend AG-05 pipeline."
            />
          </Card>

          <DropzoneCard
            title="Optional Document Upload"
            subtitle="Plain text (.txt, .md, .csv) loads directly. Binary files mark unparsed sections as Unknown."
            file={uploadedFile}
            onFileSelect={handleFileSelect}
            accept=".txt,.md,.csv,.pdf,.docx"
            acceptLabel="TXT, MD, CSV, PDF, DOCX"
            maxSizeMb={10}
          />
        </div>

        <RedactedDiffPane
          segments={segments}
          safeExportText={liveResult?.sanitizedText ?? ""}
          exposedCount={liveResult?.entityCount ?? 0}
          unscannedNote={unknownCombined}
        />
      </div>

      {/* Safer Prompt Rewrite Card */}
      {liveResult ? (
        <SaferPromptCard
          saferPrompt={liveResult.saferPrompt || liveResult.sanitizedText}
          riskSummary={
            liveResult.entityCount > 0
              ? `Detected and masked ${liveResult.entityCount} sensitive item(s) across: ${liveResult.categoriesFound.join(", ") || "redacted fields"}.`
              : "No sensitive entities detected by the live backend check."
          }
        />
      ) : null}

      <EvidenceDisclaimer
        title="Secret-Safe Processing Notice"
        notes={[
          "Requests route through live POST /api/v1/privacy/check with malware scanning and zero-retention enforcement on the backend.",
          liveResult?.zeroRetentionConfirmed
            ? "Backend confirmed zero-retention processing for the last check."
            : "Paste content and run a check to inspect live backend redaction output.",
        ]}
      />
    </div>
  );
}
