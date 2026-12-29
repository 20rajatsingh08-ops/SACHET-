"use client";

import * as React from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import {
  PRIVACY_SAMPLES,
  analyzePrivacyEntities,
  buildSaferPrompt,
  type PrivacyEntityKey,
} from "@/data/privacy-workbench";
import { Badge, Button, Card, Textarea } from "@/components/ui";
import {
  DropzoneCard,
  EvidenceDisclaimer,
} from "@/components/scanners/shared";
import { EntityTogglePills } from "./EntityTogglePills";
import { RedactedDiffPane } from "./RedactedDiffPane";
import { SaferPromptCard } from "./SaferPromptCard";

const ALL_ENABLED: Record<PrivacyEntityKey, boolean> = {
  email: true,
  phone: true,
  address: true,
  api_key: true,
  credential: true,
};

export function PrivacyWorkbench() {
  const [rawText, setRawText] = React.useState(PRIVACY_SAMPLES[0].text);
  const [enabled, setEnabled] =
    React.useState<Record<PrivacyEntityKey, boolean>>(ALL_ENABLED);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [unscannedNote, setUnscannedNote] = React.useState<string | null>(null);

  const analysis = React.useMemo(
    () => analyzePrivacyEntities(rawText, enabled),
    [rawText, enabled]
  );

  const saferPrompt = React.useMemo(
    () => buildSaferPrompt(analysis.safeExportText),
    [analysis.safeExportText]
  );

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
          setRawText(reader.result.slice(0, 8000));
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
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="purple" size="sm" dot>
          Privacy Guardian · PII &amp; Secret Workbench
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          AI Privacy Guardian
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Inspect and redact emails, phone numbers, street addresses, API keys,
          and credentials side-by-side before sharing content with external AI tools.
        </p>
      </div>

      {/* Controls & Entity Toggle Bar */}
      <Card variant="glass" padding="md" className="flex flex-col gap-4 border-border-default">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Samples:
            </span>
            {PRIVACY_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setRawText(sample.text);
                  setUnscannedNote(null);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-1 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition-colors hover:border-border-cyan hover:bg-cyan-softer focus-ring cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {sample.label}
              </button>
            ))}
          </div>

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
        </div>

        <EntityTogglePills
          enabled={enabled}
          counts={analysis.counts}
          onToggle={handleToggle}
          onRedactAll={() => setEnabled(ALL_ENABLED)}
        />
      </Card>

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
              hint="Exports and copy actions always keep API keys and credentials masked."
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
          segments={analysis.segments}
          safeExportText={analysis.safeExportText}
          exposedCount={analysis.exposedCount}
          unscannedNote={unscannedNote}
        />
      </div>

      {/* Safer Prompt Rewrite Card */}
      <SaferPromptCard
        saferPrompt={saferPrompt}
        riskSummary={analysis.riskSummary}
      />

      <EvidenceDisclaimer
        title="Secret-Safe Processing Notice"
        notes={[
          "API keys, bearer tokens, JWTs, and passwords are always masked in copyable/exportable previews even if a rule toggle is turned off.",
          "Client-side regex redaction catches common formats; embedded images or scanned PDFs remain marked Unknown / Not Scanned.",
        ]}
      />
    </div>
  );
}
