"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MockVerdictLevel, ModalityOption } from "@/data/home";
import { Badge, Button, type BadgeVariant } from "@/components/ui";

export type ScannerState = "idle" | "typing" | "scanning" | "preview" | "error";

export interface LiveScanResult {
  verdict: MockVerdictLevel;
  score: number;
  headline: string;
  summary: string;
  findings: string[];
  isLive?: boolean;
}

const VERDICT_META: Record<
  MockVerdictLevel,
  {
    label: string;
    badgeVariant: BadgeVariant;
    borderClass: string;
    scoreClass: string;
    icon: React.ReactNode;
  }
> = {
  safe: {
    label: "Low Risk",
    badgeVariant: "success",
    borderClass: "border-border-success bg-success-soft/40",
    scoreClass: "text-success-400",
    icon: <CheckCircle2 className="h-5 w-5 text-success-400" aria-hidden="true" />,
  },
  caution: {
    label: "Caution",
    badgeVariant: "warning",
    borderClass: "border-border-warning bg-warning-soft/40",
    scoreClass: "text-warning-400",
    icon: <AlertTriangle className="h-5 w-5 text-warning-400" aria-hidden="true" />,
  },
  high_risk: {
    label: "High Risk",
    badgeVariant: "danger",
    borderClass: "border-border-danger bg-danger-soft/40",
    scoreClass: "text-danger-300",
    icon: <ShieldAlert className="h-5 w-5 text-danger-400" aria-hidden="true" />,
  },
};

export interface ScanStatusBannerProps {
  state: ScannerState;
  modality: ModalityOption;
  progress: number;
  activeStepIndex: number;
  inputLength: number;
  result?: LiveScanResult | null;
  errorMessage?: string | null;
  onReset: () => void;
}

export function ScanStatusBanner({
  state,
  modality,
  progress,
  activeStepIndex,
  inputLength,
  result,
  errorMessage,
  onReset,
}: ScanStatusBannerProps) {
  if (state === "idle") {
    return null;
  }

  if (state === "typing") {
    return (
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-cyan/40 bg-cyan-softer px-3.5 py-2 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full bg-cyan-400"
            aria-hidden="true"
          />
          Ready to scan{" "}
          <strong className="font-medium text-cyan-300">{modality.label}</strong>{" "}
          with SACHET AI
        </span>
        <span className="font-mono text-[11px] text-text-muted tabular-nums">
          {inputLength} chars · Press Enter or click Scan
        </span>
      </div>
    );
  }

  if (state === "scanning") {
    const stepText =
      modality.scanSteps[activeStepIndex] ?? modality.scanSteps[0];

    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-4 rounded-xl border border-border-purple bg-purple-soft/45 p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-text-primary">
            <Loader2
              className="h-4 w-4 animate-spin text-cyan-300"
              aria-hidden="true"
            />
            <span>{stepText}</span>
          </div>
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
            {progress}%
          </span>
        </div>

        <div className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
          <div
            className="h-full rounded-full bg-gradient-brand transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div
        role="alert"
        className="mt-4 rounded-xl border border-border-danger bg-danger-soft/40 p-4 sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-danger-400" />
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Scan Failed
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                {errorMessage || "Could not reach the SACHET backend API."}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={onReset}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const displayResult: LiveScanResult = result ?? {
    ...modality.mockResult,
    isLive: false,
  };
  const meta = VERDICT_META[displayResult.verdict];

  return (
    <div
      role="region"
      aria-label="Scan result"
      className={cn("mt-4 rounded-xl border p-4 sm:p-5", meta.borderClass)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">{meta.icon}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={meta.badgeVariant} size="sm" dot>
                {meta.label}
              </Badge>
              <Badge variant="default" size="sm">
                {displayResult.isLive ? `${modality.label} Live Scan` : `${modality.label} Preview`}
              </Badge>
            </div>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              {displayResult.headline}
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              {displayResult.summary}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Safety Score
            </span>
            <span
              className={cn(
                "font-mono text-2xl font-bold tabular-nums",
                meta.scoreClass
              )}
            >
              {displayResult.score}
              <span className="text-sm font-normal text-text-muted">/100</span>
            </span>
          </div>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-border-subtle pt-3.5 sm:grid-cols-3">
        {displayResult.findings.map((finding) => (
          <li
            key={finding}
            className="rounded-lg border border-border-subtle bg-bg-elevated/80 px-3 py-2 text-xs leading-relaxed text-text-secondary"
          >
            {finding}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-text-muted">
          {displayResult.isLive
            ? "Live analysis via SACHET AI backend"
            : "Simulated Phase 2 preview · Connect API in Phase 3+"}
        </span>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={onReset}
        >
          Scan Another
        </Button>
      </div>
    </div>
  );
}