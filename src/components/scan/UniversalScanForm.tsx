"use client";

import * as React from "react";
import {
  Link2,
  Lock,
  RotateCcw,
  ScanSearch,
  Sparkles,
  X,
} from "lucide-react";
import { SCAN_MODALITIES, type ModalityId } from "@/data/home";
import {
  SCAN_MODALITY_SPECS,
  SCAN_SAMPLES,
  detectModalityHint,
} from "@/data/scan";
import {
  Button,
  Card,
  FileDropzone,
  Input,
  Textarea,
} from "@/components/ui";
import { ModalityChipGroup } from "@/components/home/ModalityChipGroup";

export interface UniversalScanFormProps {
  modality: ModalityId;
  value: string;
  file: File | null;
  isRunning: boolean;
  onModalityChange: (id: ModalityId) => void;
  onValueChange: (next: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  onReset: () => void;
  onLoadSample: (modality: ModalityId, sampleValue: string) => void;
}

export function UniversalScanForm({
  modality,
  value,
  file,
  isRunning,
  onModalityChange,
  onValueChange,
  onFileChange,
  onSubmit,
  onReset,
  onLoadSample,
}: UniversalScanFormProps) {
  const spec =
    SCAN_MODALITY_SPECS.find((s) => s.id === modality) ?? SCAN_MODALITY_SPECS[0];

  const detectedHint = React.useMemo(() => {
    if (spec.inputKind === "file") return null;
    const hint = detectModalityHint(value);
    if (!hint || hint === modality) return null;
    return hint;
  }, [spec.inputKind, value, modality]);

  const detectedLabel = detectedHint
    ? SCAN_MODALITY_SPECS.find((s) => s.id === detectedHint)?.label ?? detectedHint
    : null;

  const canSubmit =
    !isRunning && (spec.inputKind === "file" ? Boolean(file) : value.trim().length > 0);

  const hasContent = Boolean(file) || value.trim().length > 0;

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit();
  };

  return (
    <Card variant="glass" padding="md" className="border-border-default shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border-subtle">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Input &amp; Modality Router
          </h2>
          <p className="text-xs text-text-muted">
            Select a modality or paste content to see auto-detection hints.
          </p>
        </div>

        {/* One-click sample chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Samples:
          </span>
          {SCAN_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isRunning}
              onClick={() => onLoadSample(sample.modality, sample.value)}
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-1 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition-colors hover:border-border-cyan hover:bg-cyan-softer focus-ring cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Modality Selector Chips */}
      <div className="mt-4">
        <ModalityChipGroup
          modalities={SCAN_MODALITIES}
          selectedId={modality}
          onSelect={onModalityChange}
          disabled={isRunning}
        />
      </div>

      {/* Auto-detect hint banner */}
      {detectedHint && detectedLabel && !isRunning && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-cyan/40 bg-cyan-softer px-3 py-2 text-xs text-text-secondary">
          <span>
            This looks like a{" "}
            <strong className="font-semibold text-cyan-300">
              {detectedLabel}
            </strong>{" "}
            input. Switch modality for tailored parsing?
          </span>
          <button
            type="button"
            onClick={() => onModalityChange(detectedHint)}
            className="rounded px-2 py-0.5 font-medium text-cyan-300 transition-colors hover:bg-cyan-soft focus-ring cursor-pointer"
          >
            Switch to {detectedLabel}
          </button>
        </div>
      )}

      {/* Dynamic Input Control */}
      <form onSubmit={handleFormSubmit} className="mt-4 flex flex-col gap-4">
        {spec.inputKind === "url" && (
          <Input
            label="Suspicious URL"
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            placeholder={spec.placeholder}
            disabled={isRunning}
            inputSize="lg"
            leftIcon={<Link2 className="h-4 w-4" />}
            rightElement={
              value && !isRunning ? (
                <button
                  type="button"
                  onClick={() => onValueChange("")}
                  aria-label="Clear URL input"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
          />
        )}

        {spec.inputKind === "textarea" && (
          <Textarea
            label={`${spec.label} Content`}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            placeholder={spec.placeholder}
            disabled={isRunning}
            rows={5}
            hint={`${value.length} characters · Paste raw headers or text for best accuracy.`}
          />
        )}

        {spec.inputKind === "file" && (
          <FileDropzone
            file={file}
            onFileSelect={onFileChange}
            accept={spec.accept ?? "*/*"}
            acceptLabel={spec.acceptLabel ?? "Supported files"}
            maxSizeMb={spec.maxSizeMb ?? 20}
            disabled={isRunning}
          />
        )}

        {/* Action Row */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5 text-xs text-text-muted">
            <Lock className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
            <span>Sensitive content is redacted before external AI analysis.</span>
          </p>

          <div className="flex items-center gap-2">
            {hasContent && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={onReset}
              >
                {isRunning ? "Cancel" : "Clear / Reset"}
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isRunning}
              disabled={!canSubmit}
              leftIcon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
            >
              {isRunning ? "Running Checks..." : "Run Security Check"}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
