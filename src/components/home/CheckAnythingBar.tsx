"use client";

import * as React from "react";
import {
  Loader2,
  Lock,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CHECK_ANYTHING_PRIVACY_NOTE,
  SCAN_MODALITIES,
  type MockVerdictLevel,
  type ModalityId,
} from "@/data/home";
import { Badge, Input } from "@/components/ui";
import { getActiveSupabaseAccessToken } from "@/lib/auth/session";
import { ModalityChipGroup } from "./ModalityChipGroup";
import {
  ScanStatusBanner,
  type LiveScanResult,
  type ScannerState,
} from "./ScanStatusBanner";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://sachet-backend-n5fd.onrender.com"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 45000;

export interface CheckAnythingBarProps {
  onStateChange?: (state: ScannerState, modalityId: ModalityId) => void;
  className?: string;
}

function getScanEndpointAndPayload(modalityId: ModalityId, value: string) {
  const id = modalityId as string;

  if (id === "email") {
    return {
      path: "/api/v1/scans/email",
      body: { body: value, subject: "Web scan" },
    };
  }

  if (id === "message" || id === "sms" || id === "whatsapp" || id === "ai_prompt") {
    return {
      path: "/api/v1/scans/message",
      body: {
        content: value,
        channel: id === "whatsapp" ? "whatsapp" : "sms",
      },
    };
  }

  return {
    path: "/api/v1/scans/url",
    body: { url: value },
  };
}

function normalizeScanResponse(
  raw: Record<string, unknown>,
  fallbackModalityLabel: string
): LiveScanResult {
  const rawLevel = String(
    raw.riskLevel ?? raw.risk_level ?? raw.verdict ?? ""
  ).toLowerCase();

  const score =
    typeof raw.confidencePercent === "number"
      ? Math.max(0, Math.min(100, Math.round(raw.confidencePercent)))
      : typeof raw.safety_score === "number"
        ? Math.max(0, Math.min(100, Math.round(raw.safety_score)))
        : typeof raw.risk_score === "number"
          ? Math.max(0, Math.min(100, Math.round(100 - raw.risk_score)))
          : typeof raw.score === "number"
            ? Math.max(0, Math.min(100, Math.round(100 - raw.score)))
            : 50;

  let verdict: MockVerdictLevel = "caution";
  if (rawLevel === "low" || rawLevel === "safe") {
    verdict = "safe";
  } else if (
    rawLevel === "high" ||
    rawLevel === "critical" ||
    rawLevel === "malicious" ||
    rawLevel === "phish"
  ) {
    verdict = "high_risk";
  }

  const rawFindings = Array.isArray(raw.recommendations)
    ? raw.recommendations
    : Array.isArray(raw.evidence_citations)
      ? raw.evidence_citations
      : Array.isArray(raw.findings)
        ? raw.findings
        : Array.isArray(raw.reasons)
          ? raw.reasons
          : Array.isArray(raw.signals)
            ? raw.signals
            : [];

  const findings = rawFindings
    .map((item) =>
      typeof item === "string"
        ? item
        : typeof item === "object" && item !== null && "detail" in item
          ? String((item as { detail?: unknown }).detail ?? "")
          : ""
    )
    .filter(Boolean)
    .slice(0, 3);

  return {
    verdict,
    score,
    headline:
      typeof raw.headline === "string" && raw.headline.trim()
        ? raw.headline
        : `${fallbackModalityLabel} scan completed`,
    summary:
      typeof raw.summary === "string" && raw.summary.trim()
        ? raw.summary
        : typeof raw.explanation === "string" && raw.explanation.trim()
          ? raw.explanation
          : "Live analysis received from SACHET backend.",
    findings:
      findings.length > 0
        ? findings
        : [
          "Backend endpoint responded successfully",
          "Threat signals evaluated via SACHET API",
          "Review full report details in dashboard",
        ],
    isLive: true,
  };
}

export function CheckAnythingBar({
  onStateChange,
  className,
}: CheckAnythingBarProps) {
  const [selectedId, setSelectedId] = React.useState<ModalityId>("url");
  const [query, setQuery] = React.useState("");
  const [scanState, setScanState] = React.useState<ScannerState>("idle");
  const [progress, setProgress] = React.useState(0);
  const [activeStepIndex, setActiveStepIndex] = React.useState(0);
  const [result, setResult] = React.useState<LiveScanResult | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  const activeModality =
    SCAN_MODALITIES.find((m) => m.id === selectedId) ?? SCAN_MODALITIES[0];

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  React.useEffect(() => {
    onStateChange?.(scanState, selectedId);
  }, [scanState, selectedId, onStateChange]);

  const handleSelectModality = (id: ModalityId) => {
    clearTimers();
    setSelectedId(id);
    setProgress(0);
    setActiveStepIndex(0);
    setResult(null);
    setErrorMessage(null);
    setScanState(query.trim().length > 0 ? "typing" : "idle");
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setQuery(nextValue);
    setErrorMessage(null);

    if (scanState !== "scanning") {
      setScanState(nextValue.trim().length > 0 ? "typing" : "idle");
    }
  };

  const handleTrySample = () => {
    clearTimers();
    setResult(null);
    setErrorMessage(null);
    setQuery(activeModality.sampleInput);
    setScanState("typing");
  };

  const handleReset = () => {
    clearTimers();
    setQuery("");
    setProgress(0);
    setActiveStepIndex(0);
    setResult(null);
    setErrorMessage(null);
    setScanState("idle");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || scanState === "scanning") return;

    clearTimers();
    setResult(null);
    setErrorMessage(null);
    setScanState("scanning");
    setProgress(18);
    setActiveStepIndex(0);

    timersRef.current.push(
      setTimeout(() => {
        setProgress(54);
        setActiveStepIndex(1);
      }, 650),
      setTimeout(() => {
        setProgress(88);
        setActiveStepIndex(2);
      }, 1400)
    );

    const { path, body } = getScanEndpointAndPayload(selectedId, trimmed);
    const token = await getActiveSupabaseAccessToken();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Idempotency-Key":
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}`,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimers();

      if (response.status === 401) {
        setProgress(0);
        setErrorMessage(
          "Backend requires authentication (401 Unauthorized). Sign in first or store a valid Bearer token in sachet_access_token."
        );
        setScanState("error");
        return;
      }

      if (!response.ok) {
        const text = await response.text();
        setProgress(0);
        setErrorMessage(
          `API error ${response.status} on ${path}: ${text.slice(0, 180) || "Request failed"}`
        );
        setScanState("error");
        return;
      }

      const data = (await response.json()) as Record<string, unknown>;
      setResult(normalizeScanResponse(data, activeModality.label));
      setProgress(100);
      setScanState("preview");
    } catch (err) {
      clearTimers();
      setProgress(0);
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage(
          "Request timed out while waking SACHET backend. Try again in a moment."
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Network error while contacting SACHET backend."
        );
      }
      setScanState("error");
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const isScanning = scanState === "scanning";
  const canScan = query.trim().length > 0 && !isScanning;

  return (
    <div
      id="check-anything"
      className={cn("relative scroll-mt-24", className)}
    >
      <div
        data-cursor-state={
          isScanning ? "processing" : scanState === "preview" ? "success" : undefined
        }
        className={cn(
          "relative overflow-hidden rounded-2xl border bg-surface-glass-strong/80 p-5 shadow-[var(--shadow-inset-top),var(--shadow-xl)] backdrop-blur-xl transition-all duration-300 sm:p-6 md:p-7",
          isScanning
            ? "border-border-cyan shadow-[var(--shadow-glow-cyan)] scanner-shell scanner-shell-scanning"
            : scanState === "typing"
              ? "border-border-cyan/80 shadow-[var(--shadow-inset-top),var(--shadow-glow-cyan)] scanner-shell scanner-shell-active"
              : "border-border-cyan/45 hover:border-border-cyan/75 scanner-shell"
        )}
      >
        {isScanning && (
          <div
            aria-hidden="true"
            className="animate-scan-sweep pointer-events-none absolute inset-0"
          />
        )}

        <div className="relative z-[var(--z-content)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-cyan bg-cyan-soft text-cyan-300">
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-text-primary sm:text-lg">
                  Check Anything
                </h2>
                <p className="text-xs text-text-muted">
                  Instant AI-assisted risk screening across 8 threat modalities
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant={
                  scanState === "scanning"
                    ? "purple"
                    : scanState === "typing"
                      ? "cyan"
                      : scanState === "error"
                        ? "danger"
                        : "default"
                }
                size="sm"
                dot
                pulse={isScanning}
              >
                {scanState === "idle" && "Idle"}
                {scanState === "typing" && "Input Ready"}
                {scanState === "scanning" && "Scanning"}
                {scanState === "preview" && "Scan Complete"}
                {scanState === "error" && "Error"}
              </Badge>
              <button
                type="button"
                onClick={handleTrySample}
                disabled={isScanning}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-soft hover:text-cyan-300 focus-ring disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Try sample
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col gap-3 rounded-xl border border-border-default/80 bg-bg-elevated/85 p-2 shadow-[var(--shadow-inset-top)] backdrop-blur-xl transition-all duration-200 focus-within:border-cyan-400 focus-within:shadow-[var(--shadow-glow-cyan)] sm:flex-row sm:items-stretch"
          >
            <Input
              aria-label={`Enter ${activeModality.label} to scan`}
              value={query}
              onChange={handleInputChange}
              placeholder={activeModality.placeholder}
              disabled={isScanning}
              inputSize="lg"
              leftIcon={<ShieldCheck className="h-4 w-4 text-cyan-300" />}
              rightElement={
                query && !isScanning ? (
                  <button
                    type="button"
                    aria-label="Clear scan input"
                    onClick={handleReset}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : undefined
              }
              wrapperClassName="flex-1"
              className="border-transparent bg-transparent text-text-primary placeholder:text-text-muted focus:border-transparent focus:ring-0"
            />

            <button
              type="submit"
              disabled={!canScan}
              data-cursor-state={isScanning ? "processing" : undefined}
              className={cn(
                "group relative inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-cyan-300 via-cyan-400 to-accent-400 px-6 text-sm font-semibold tracking-tight text-text-inverse shadow-[var(--shadow-glow-cyan)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base sm:min-w-[172px]",
                canScan
                  ? "hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:scale-[0.98]"
                  : "cursor-not-allowed opacity-70"
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-text-primary/25 to-transparent transition-transform duration-500 group-hover:translate-x-full"
              />
              {isScanning ? (
                <>
                  <Loader2 className="relative h-4 w-4 animate-spin" aria-hidden="true" />
                  <span className="relative">Scanning...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="relative h-4 w-4" aria-hidden="true" />
                  <span className="relative">Scan {activeModality.label}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <ModalityChipGroup
              modalities={SCAN_MODALITIES}
              selectedId={selectedId}
              onSelect={handleSelectModality}
              disabled={isScanning}
            />
          </div>

          <ScanStatusBanner
            state={scanState}
            modality={activeModality}
            progress={progress}
            activeStepIndex={activeStepIndex}
            inputLength={query.length}
            result={result}
            errorMessage={errorMessage}
            onReset={handleReset}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs text-text-muted">
            <p className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
              <span>{CHECK_ANYTHING_PRIVACY_NOTE}</span>
            </p>
            <a
              href="#privacy"
              className="font-medium text-text-secondary underline decoration-border-strong underline-offset-2 transition-colors hover:text-cyan-300"
            >
              Privacy &amp; Consent
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}