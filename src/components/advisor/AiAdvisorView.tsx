"use client";

import * as React from "react";
import { ArrowRight, Bot, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import {
  AI_TASK_FILTERS,
  SENSITIVITY_FILTERS,
  type AiTaskKind,
  type DataSensitivity,
} from "@/data/ai-advisor";
import {
  BACKEND_API_ORIGIN,
  getActiveSupabaseAccessToken,
  liveRefreshSupabaseToken,
} from "@/lib/auth/session";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Chip,
  InlineAlert,
  SkeletonBlock,
  Textarea,
} from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { EvidenceDisclaimer } from "@/components/scanners/shared";

interface AiAdvisorPolicySummary {
  id: string;
  name: string;
  overallRating: "pass" | "warn" | "block";
  sourceDate: string;
}

interface AiAdvisorCompareResponse {
  platforms: AiAdvisorPolicySummary[];
  disclaimer: string;
}

interface AiAdvisorAnalyzeResponse {
  safeToSendAsIs: boolean;
  riskLevel: "critical" | "high" | "medium" | "low" | "unknown";
  maskedPreview: string;
  maskedCount: number;
  guidance: string[];
  disclaimer: string;
}

const RATING_BADGE: Record<
  AiAdvisorPolicySummary["overallRating"],
  { variant: "success" | "warning" | "danger"; label: string }
> = {
  pass: { variant: "success", label: "Pass" },
  warn: { variant: "warning", label: "Caution" },
  block: { variant: "danger", label: "Avoid for Secrets" },
};

export function AiAdvisorView() {
  const [task, setTask] = React.useState<AiTaskKind>("code");
  const [sensitivity, setSensitivity] =
    React.useState<DataSensitivity>("moderate");
  const [platforms, setPlatforms] = React.useState<AiAdvisorPolicySummary[]>([]);
  const [disclaimer, setDisclaimer] = React.useState(
    "No AI platform is 100% safe for unredacted secrets."
  );
  const [loadingCompare, setLoadingCompare] = React.useState(true);
  const [compareError, setCompareError] = React.useState<string | null>(null);

  const [draftPrompt, setDraftPrompt] = React.useState("");
  const [targetPlatform, setTargetPlatform] = React.useState(
    "enterprise-api-zdr"
  );
  const [analyzing, setAnalyzing] = React.useState(false);
  const [analyzeError, setAnalyzeError] = React.useState<string | null>(null);
  const [analyzeResult, setAnalyzeResult] =
    React.useState<AiAdvisorAnalyzeResponse | null>(null);

  const loadComparison = React.useCallback(
    async (
      nextTask: AiTaskKind,
      nextSensitivity: DataSensitivity,
      usePost: boolean
    ) => {
      setLoadingCompare(true);
      setCompareError(null);
      try {
        const response = await fetch(
          `${BACKEND_API_ORIGIN}/api/v1/ai-advisor/compare`,
          usePost
            ? {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  task: nextTask,
                  sensitivity: nextSensitivity,
                }),
              }
            : { method: "GET" }
        );
        if (!response.ok) {
          throw new Error(`Compare API returned ${response.status}.`);
        }
        const data = (await response.json()) as AiAdvisorCompareResponse;
        setPlatforms(Array.isArray(data.platforms) ? data.platforms : []);
        if (data.disclaimer) setDisclaimer(data.disclaimer);
        if (data.platforms?.[0]?.id) {
          setTargetPlatform((prev) => prev || data.platforms[0].id);
        }
      } catch (err) {
        setPlatforms([]);
        setCompareError(
          err instanceof Error
            ? err.message
            : "Unable to load live AI platform comparison."
        );
      } finally {
        setLoadingCompare(false);
      }
    },
    []
  );

  React.useEffect(() => {
    void loadComparison(task, sensitivity, false);
    // Initial GET load on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTaskChange = (nextTask: AiTaskKind) => {
    setTask(nextTask);
    void loadComparison(nextTask, sensitivity, true);
  };

  const handleSensitivityChange = (nextSensitivity: DataSensitivity) => {
    setSensitivity(nextSensitivity);
    void loadComparison(task, nextSensitivity, true);
  };

  const handleAnalyzePrompt = async () => {
    const prompt = draftPrompt.trim();
    if (!prompt || analyzing) return;

    setAnalyzing(true);
    setAnalyzeError(null);

    let token = await getActiveSupabaseAccessToken();
    if (!token) {
      setAnalyzing(false);
      setAnalyzeError(
        "Please sign in first to analyze a prompt via the live backend."
      );
      return;
    }

    try {
      const execute = (bearer: string) =>
        fetch(`${BACKEND_API_ORIGIN}/api/v1/ai-advisor/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${bearer}`,
          },
          body: JSON.stringify({
            prompt,
            targetPlatform,
            sensitivity,
          }),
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
        setAnalyzeError(
          `Analyze API error ${response.status}: ${detail.slice(0, 200) || "Request failed."}`
        );
        return;
      }

      const data = (await response.json()) as AiAdvisorAnalyzeResponse;
      setAnalyzeResult(data);
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : "Network error while analyzing prompt."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="purple" size="sm" dot>
            AI Platform Comparison · Live Backend
          </Badge>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            AI Advisor
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Compare live platform guidance from{" "}
            <code className="font-mono text-xs text-cyan-300">
              /api/v1/ai-advisor/compare
            </code>{" "}
            and check draft prompts via{" "}
            <code className="font-mono text-xs text-cyan-300">
              POST /api/v1/ai-advisor/analyze
            </code>
            .
          </p>
        </div>

        <ButtonLink
          href="/privacy"
          variant="outline"
          size="md"
          leftIcon={<EyeOff className="h-4 w-4" aria-hidden="true" />}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="w-fit"
        >
          Redact Before Sharing
        </ButtonLink>
      </div>

      {/* Explicit Policy Rule Banner */}
      <InlineAlert severity="high" title={`Rule: ${disclaimer}`}>
        Even zero-retention enterprise tiers can be impacted by misconfigured
        workspace logging, browser extensions, or human copy/paste errors.
        Always mask API keys, credentials, and PII before sending.
      </InlineAlert>

      {/* Filter Controls */}
      <Card variant="glass" padding="md" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Filter by Task
          </span>
          <div role="group" aria-label="Filter by AI task" className="flex flex-wrap gap-1.5">
            {AI_TASK_FILTERS.filter((opt) => opt.id !== "all").map((opt) => (
              <Chip
                key={opt.id}
                active={task === opt.id}
                size="sm"
                onClick={() => handleTaskChange(opt.id as AiTaskKind)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Data Sensitivity
          </span>
          <div role="group" aria-label="Filter by data sensitivity" className="flex flex-wrap gap-1.5">
            {SENSITIVITY_FILTERS.filter((opt) => opt.id !== "all").map((opt) => (
              <Chip
                key={opt.id}
                active={sensitivity === opt.id}
                size="sm"
                onClick={() =>
                  handleSensitivityChange(opt.id as DataSensitivity)
                }
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      {compareError ? (
        <InlineAlert severity="critical" title="Compare API Error">
          {compareError}
        </InlineAlert>
      ) : null}

      {/* Live Comparison Cards */}
      {loadingCompare ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SkeletonBlock variant="card" className="h-28" />
          <SkeletonBlock variant="card" className="h-28" />
        </div>
      ) : platforms.length === 0 ? (
        <Card variant="default" padding="md">
          <EmptyState
            icon={<Bot className="h-5 w-5 text-purple-300" aria-hidden="true" />}
            title="No platform policies returned"
            description="Try retrying or changing the task and sensitivity filters."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void loadComparison(task, sensitivity, true)}
              >
                Retry Compare
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {platforms.map((platform) => {
            const badge = RATING_BADGE[platform.overallRating];
            const isSelected = targetPlatform === platform.id;
            return (
              <Card
                key={platform.id}
                variant={isSelected ? "glass" : "default"}
                padding="md"
                className={
                  isSelected
                    ? "flex flex-col gap-3 border-border-cyan"
                    : "flex flex-col gap-3"
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-text-primary">
                    {platform.name}
                  </h2>
                  <Badge variant={badge.variant} size="sm" dot>
                    {badge.label}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                  <span className="font-mono">
                    Source date: {platform.sourceDate}
                  </span>
                  <Button
                    type="button"
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setTargetPlatform(platform.id)}
                  >
                    {isSelected ? "Selected Target" : "Select Target"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Live Prompt Analyzer */}
      <Card variant="glass" padding="md" className="flex flex-col gap-4 border-border-default">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-text-primary">
            Analyze Draft Prompt (Live)
          </h2>
          <p className="text-xs text-text-secondary">
            Target platform:{" "}
            <code className="font-mono text-cyan-300">{targetPlatform}</code> ·
            Sensitivity: <span className="font-mono">{sensitivity}</span>
          </p>
        </div>

        <Textarea
          value={draftPrompt}
          onChange={(e) => setDraftPrompt(e.target.value)}
          rows={4}
          aria-label="Draft prompt for live AI advisor analysis"
          placeholder="Paste a draft prompt to evaluate before sending to an AI tool..."
        />

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!draftPrompt.trim() || analyzing}
            onClick={() => void handleAnalyzePrompt()}
            leftIcon={
              analyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              )
            }
          >
            {analyzing ? "Analyzing..." : "Analyze Prompt"}
          </Button>
        </div>

        {analyzeError ? (
          <InlineAlert severity="critical" title="Analyze API Error">
            {analyzeError}
          </InlineAlert>
        ) : null}

        {analyzeResult ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={analyzeResult.safeToSendAsIs ? "success" : "danger"}
                size="sm"
                dot
              >
                {analyzeResult.safeToSendAsIs
                  ? "No obvious blockers detected"
                  : "Redaction recommended before sending"}
              </Badge>
              <Badge variant="default" size="sm">
                Risk: {analyzeResult.riskLevel}
              </Badge>
              <Badge variant="purple" size="sm">
                Masked: {analyzeResult.maskedCount}
              </Badge>
            </div>

            <div>
              <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
                Masked Preview
              </p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-border-subtle bg-bg-void/80 p-3 font-mono text-xs text-text-primary">
                {analyzeResult.maskedPreview}
              </pre>
            </div>

            {analyzeResult.guidance.length > 0 ? (
              <ul className="flex flex-col gap-1.5 text-xs text-text-secondary">
                {analyzeResult.guidance.map((tip) => (
                  <li key={tip} className="rounded-lg border border-border-subtle bg-surface-1/60 px-3 py-2">
                    {tip}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Card>

      <EvidenceDisclaimer
        title="Policy Snapshot Disclaimer"
        notes={[
          disclaimer,
          "Data is loaded live from /api/v1/ai-advisor/compare and /api/v1/ai-advisor/analyze.",
        ]}
      />
    </div>
  );
}
