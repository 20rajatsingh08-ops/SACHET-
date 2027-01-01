"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import type { ModalityId } from "@/data/home";
import type { RiskLevel } from "@/data/dashboard";
import { PIPELINE_STEPS, type ScanResultPreview } from "@/data/scan";
import {
  BACKEND_API_ORIGIN,
  getActiveSupabaseAccessToken,
  liveRefreshSupabaseToken,
} from "@/lib/auth/session";
import type { AgentStep } from "@/types/app";
import { Badge, Card, InlineAlert } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { AgentExecutionTracker } from "./AgentExecutionTracker";
import { DemoReplaySelector } from "./DemoReplaySelector";
import { ScanResultPreviewCard } from "./ScanResultPreviewCard";
import { UniversalScanForm } from "./UniversalScanForm";

const REQUEST_TIMEOUT_MS = 45_000;

function createInitialSteps(): AgentStep[] {
  return PIPELINE_STEPS.map((step) => ({
    id: step.id,
    code: step.code,
    name: step.name,
    status: "pending",
  }));
}

function mapRiskLevel(raw: unknown): RiskLevel {
  const val = String(raw ?? "").trim().toLowerCase();
  if (val === "critical") return "Critical";
  if (val === "high" || val === "malicious" || val === "phish") return "High";
  if (val === "medium" || val === "caution" || val === "suspicious") return "Medium";
  if (val === "low" || val === "safe" || val === "benign") return "Low";
  return "Unknown";
}

function mapConfidenceBand(
  rawBand: unknown,
  percent: number | null
): ScanResultPreview["confidenceBand"] {
  const val = String(rawBand ?? "").trim().toLowerCase();
  if (val === "high") return "High";
  if (val === "medium" || val === "moderate") return "Moderate";
  if (val === "low") return "Low";
  if (val === "unverified") return "Unverified";
  if (percent === null) return "Unverified";
  if (percent >= 75) return "High";
  if (percent >= 45) return "Moderate";
  return "Low";
}

function toStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      if (entry && typeof entry === "object") {
        const obj = entry as Record<string, unknown>;
        return String(
          obj.summary ??
            obj.title ??
            obj.description ??
            obj.message ??
            obj.label ??
            obj.claim ??
            ""
        ).trim();
      }
      return "";
    })
    .filter(Boolean);
}

function normalizeBackendScanResult(
  raw: Record<string, unknown>,
  modality: ModalityId,
  targetLabel: string
): ScanResultPreview {
  const riskLevel = mapRiskLevel(raw.risk_level ?? raw.riskLevel ?? raw.verdict);
  const rawConfidence =
    typeof raw.confidence_percent === "number"
      ? raw.confidence_percent
      : typeof raw.confidencePercent === "number"
        ? raw.confidencePercent
        : typeof raw.confidence === "number"
          ? raw.confidence <= 1
            ? raw.confidence * 100
            : raw.confidence
          : null;
  const confidencePercent =
    rawConfidence !== null
      ? Math.max(0, Math.min(100, Math.round(rawConfidence)))
      : null;

  const indicators = [
    ...toStringList(raw.indicators),
    ...toStringList(raw.findings),
    ...toStringList(raw.evidence_citations),
  ];

  const recommendations = toStringList(raw.recommendations);

  const unknowns = toStringList(raw.unknowns ?? raw.limitations);

  const summary =
    typeof raw.summary === "string" && raw.summary.trim()
      ? raw.summary.trim()
      : typeof raw.explanation === "string" && raw.explanation.trim()
        ? raw.explanation.trim()
        : typeof raw.message === "string" && raw.message.trim()
          ? raw.message.trim()
          : `Completed live backend scan for ${targetLabel}.`;

  const headline =
    typeof raw.headline === "string" && raw.headline.trim()
      ? raw.headline.trim()
      : `Risk classification: ${riskLevel}`;

  return {
    modality,
    riskLevel,
    confidencePercent,
    confidenceBand: mapConfidenceBand(
      raw.confidence_band ?? raw.confidenceBand,
      confidencePercent
    ),
    headline,
    summary,
    targetLabel,
    indicators:
      indicators.length > 0
        ? Array.from(new Set(indicators)).slice(0, 8)
        : ["No additional threat indicators returned by the backend."],
    unknowns:
      unknowns.length > 0
        ? unknowns
        : ["Backend returned no additional unknowns for this scan."],
    recommendations,
  };
}

export function ScanWorkbench() {
  const router = useRouter();
  const [modality, setModality] = React.useState<ModalityId>("url");
  const [value, setValue] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [hasStarted, setHasStarted] = React.useState(false);
  const [isRunning, setIsRunning] = React.useState(false);
  const [steps, setSteps] = React.useState<AgentStep[]>(createInitialSteps);
  const [result, setResult] = React.useState<ScanResultPreview | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const abortRef = React.useRef<AbortController | null>(null);

  const abortActive = React.useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => abortActive();
  }, [abortActive]);

  const handleReset = () => {
    abortActive();
    setIsRunning(false);
    setHasStarted(false);
    setValue("");
    setFile(null);
    setErrorMessage(null);
    setSteps(createInitialSteps());
    setResult(null);
  };

  const handleCancel = () => {
    abortActive();
    setIsRunning(false);
    setSteps((prev) =>
      prev.map((step) =>
        step.status === "running"
          ? {
              ...step,
              status: "unknown",
              message: "Execution canceled before backend completed.",
            }
          : step
      )
    );
  };

  const handleModalityChange = (next: ModalityId) => {
    abortActive();
    setModality(next);
    setFile(null);
    setIsRunning(false);
    setResult(null);
    setErrorMessage(null);
    setHasStarted(false);
    setSteps(createInitialSteps());
  };

  const handleLoadSample = (nextModality: ModalityId, sampleValue: string) => {
    abortActive();
    setModality(nextModality);
    setFile(null);
    setValue(sampleValue);
    setIsRunning(false);
    setResult(null);
    setErrorMessage(null);
    setHasStarted(false);
    setSteps(createInitialSteps());
  };

  const handleRunScan = async () => {
    const trimmed = value.trim();
    if (!trimmed && !file) return;

    abortActive();
    setErrorMessage(null);
    setHasStarted(true);
    setIsRunning(true);
    setResult(null);

    const startTime = performance.now();
    setSteps(
      PIPELINE_STEPS.map((step, idx) => ({
        id: step.id,
        code: step.code,
        name: step.name,
        status: idx === 0 ? "running" : "pending",
        message: idx === 0 ? "Authenticating and submitting to SACHET backend..." : undefined,
      }))
    );

    let token = await getActiveSupabaseAccessToken();
    if (!token) {
      setIsRunning(false);
      setErrorMessage("Please sign in to run a live scan against SACHET backend.");
      setSteps((prev) =>
        prev.map((step, idx) =>
          idx === 0
            ? { ...step, status: "unknown", message: "Authentication required (no active Supabase session)." }
            : step
        )
      );
      router.push("/login?reason=auth_required");
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const targetLabel = file?.name ?? trimmed;
    const endpointPath =
      modality === "email"
        ? "/api/v1/scans/email"
        : modality === "sms"
          ? "/api/v1/scans/message"
          : "/api/v1/scans/url";
    const payload =
      modality === "email"
        ? { body: trimmed, subject: "Web scan" }
        : modality === "sms"
          ? { content: trimmed, channel: modality }
          : { url: trimmed };

    try {
      const execute = (bearer: string) =>
        fetch(`${BACKEND_API_ORIGIN}${endpointPath}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${bearer}`,
            "Idempotency-Key":
              typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `${Date.now()}`,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

      let response = await execute(token);

      if (response.status === 401) {
        const refreshed = await liveRefreshSupabaseToken();
        if (refreshed?.accessToken) {
          token = refreshed.accessToken;
          response = await execute(token);
        }
      }

      if (response.status === 401) {
        setErrorMessage("Your session expired. Please sign in again to run a live scan.");
        setSteps((prev) =>
          prev.map((step, idx) =>
            idx === 0 ? { ...step, status: "unknown", message: "401 Unauthorized from backend." } : step
          )
        );
        return;
      }

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        setErrorMessage(
          `Backend returned ${response.status} on ${endpointPath}: ${text.slice(0, 220) || "Request failed."}`
        );
        setSteps((prev) =>
          prev.map((step, idx) =>
            idx === 0 ? { ...step, status: "unknown", message: `API error ${response.status}.` } : step
          )
        );
        return;
      }

      const data = (await response.json()) as Record<string, unknown>;
      const elapsedMs = Math.max(1, Math.round(performance.now() - startTime));

      setSteps(
        PIPELINE_STEPS.map((step) => ({
          id: step.id,
          code: step.code,
          name: step.name,
          status: "complete",
          durationMs: Math.round(elapsedMs / PIPELINE_STEPS.length),
          message: "Completed via live SACHET backend.",
        }))
      );
      setResult(normalizeBackendScanResult(data, modality, targetLabel));
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage("Scan request was canceled or timed out while contacting the backend.");
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Network error while contacting SACHET backend."
        );
      }
      setSteps((prev) =>
        prev.map((step) =>
          step.status === "running"
            ? { ...step, status: "unknown", message: "Backend request did not complete." }
            : step
        )
      );
    } finally {
      clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <Badge variant="cyan" size="sm" dot pulse className="w-fit">
          Universal Scanner · 5-Step Pipeline
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Check Anything
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Route suspicious URLs, emails, SMS messages, files, media, or AI
          prompts through SACHET&apos;s multi-agent pipeline with live progress
          tracking and explicit unknowns.
        </p>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-7">
          <UniversalScanForm
            modality={modality}
            value={value}
            file={file}
            isRunning={isRunning}
            onModalityChange={handleModalityChange}
            onValueChange={setValue}
            onFileChange={setFile}
            onSubmit={handleRunScan}
            onReset={handleReset}
            onLoadSample={handleLoadSample}
          />

          {errorMessage ? (
            <InlineAlert severity="critical" title="Live Scan Error">
              {errorMessage}
            </InlineAlert>
          ) : null}

          {result && (
            <ScanResultPreviewCard result={result} onReset={handleReset} />
          )}
        </div>

        {/* Right Panel: Live Agent Execution Tracker or Initial Empty State */}
        <div className="xl:col-span-5">
          {hasStarted ? (
            <AgentExecutionTracker
              steps={steps}
              isRunning={isRunning}
              onCancel={handleCancel}
            />
          ) : (
            <Card variant="default" padding="md">
              <EmptyState
                icon={
                  <ShieldCheck
                    className="h-5 w-5 text-cyan-300"
                    aria-hidden="true"
                  />
                }
                title="Ready to run a multi-agent security check"
                description="Choose a modality or load one of the quick sample inputs on the left. All 5 pipeline stages will execute with live status transitions, redacted handling, and separate risk/confidence scores."
                className="py-12"
              />
              <div className="mt-4 grid grid-cols-2 gap-2 text-center font-mono text-[11px] text-text-muted sm:grid-cols-4">
                {["URLs", "Email & SMS", "Media & Docs", "AI Prompts"].map(
                  (label) => (
                    <span
                      key={label}
                      className="rounded-lg border border-border-subtle bg-bg-elevated px-2.5 py-2"
                    >
                      {label}
                    </span>
                  )
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Replayable Demo & Offline Showcase Mode */}
      <DemoReplaySelector />
    </div>
  );
}
