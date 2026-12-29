"use client";

import * as React from "react";
import { ArrowRight, Bot, EyeOff } from "lucide-react";
import {
  AI_PLATFORM_POLICIES,
  AI_TASK_FILTERS,
  SENSITIVITY_FILTERS,
  type AiTaskKind,
  type DataSensitivity,
} from "@/data/ai-advisor";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Chip,
  InlineAlert,
} from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { EvidenceDisclaimer } from "@/components/scanners/shared";
import {
  AiAlternativeCompareCard,
  RedactedHandoffModal,
  type AiAlternativeCompareItem,
} from "@/components/recommendations";
import { Textarea } from "@/components/ui";
import { sanitizeForExport } from "@/lib/redaction-guard";
import { PlatformPolicyCard } from "./PlatformPolicyCard";

const SENSITIVITY_RANK: Record<DataSensitivity, number> = {
  low: 1,
  moderate: 2,
  high: 3,
};

export function AiAdvisorView() {
  const [task, setTask] = React.useState<"all" | AiTaskKind>("all");
  const [sensitivity, setSensitivity] = React.useState<"all" | DataSensitivity>("all");
  const [draftPrompt, setDraftPrompt] = React.useState(
    "Summarize incident ticket for alice@example.com without exposing sk-live-example1234567890."
  );
  const [handoffTarget, setHandoffTarget] = React.useState<AiAlternativeCompareItem | null>(null);

  const recommendedCompareItems = React.useMemo<AiAlternativeCompareItem[]>(
    () =>
      AI_PLATFORM_POLICIES.map((p) => {
        const tierLower = `${p.id} ${p.tierSummary}`.toLowerCase();
        const tier: "consumer" | "enterprise" | "local" = tierLower.includes("local")
          ? "local"
          : tierLower.includes("enterprise") || tierLower.includes("zdr")
            ? "enterprise"
            : "consumer";

        return {
          platformId: p.id,
          platformName: p.name,
          tier,
          officialPolicyUrl:
            tier === "local"
              ? "https://ollama.com/"
              : "https://cyberguard.local/ai-advisor",
          trainingPolicy: `${p.trainingOptOut.label} — ${p.trainingOptOut.detail}`,
          retentionPolicy: `${p.dataRetention.label} — ${p.dataRetention.detail}`,
          optOutAvailable: p.trainingOptOut.label,
          deletionPolicy: `${p.deletionPolicy.label} — ${p.deletionPolicy.detail}`,
          fileHandlingPolicy: `${p.fileHandling.label} — ${p.fileHandling.detail}`,
          retrievedAt: p.sourceDate,
          limitations: p.limitations || "No AI platform is 100% safe for unredacted secrets.",
        };
      }),
    []
  );

  const sanitizedPreview = React.useMemo(() => {
    const masked = sanitizeForExport(draftPrompt);
    const entities: string[] = [];
    if (masked !== draftPrompt) entities.push("SECRET_OR_PII");
    return {
      redactedPrompt: masked,
      redactedCount: masked === draftPrompt ? 0 : 1,
      entitiesMasked: entities,
    };
  }, [draftPrompt]);

  const filtered = React.useMemo(() => {
    return AI_PLATFORM_POLICIES.filter((profile) => {
      const taskMatch = task === "all" || profile.supportedTasks.includes(task);
      const sensMatch =
        sensitivity === "all" ||
        SENSITIVITY_RANK[profile.maxSensitivity] >= SENSITIVITY_RANK[sensitivity];
      return taskMatch && sensMatch;
    });
  }, [task, sensitivity]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="purple" size="sm" dot>
            AI Platform Comparison · Policy Matrix
          </Badge>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            AI Advisor
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Compare official-style data retention, training opt-out, deletion,
            and file-handling policies across AI tiers before sharing context.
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
      <InlineAlert
        severity="high"
        title="Rule: No AI platform is 100% safe for unredacted secrets"
      >
        Even zero-retention enterprise tiers can be impacted by misconfigured
        workspace logging, browser extensions, or human copy/paste errors. Always
        mask API keys, credentials, and PII inside Privacy Guardian first.
      </InlineAlert>

      {/* Filter Controls */}
      <Card variant="glass" padding="md" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Filter by Task
          </span>
          <div role="group" aria-label="Filter by AI task" className="flex flex-wrap gap-1.5">
            {AI_TASK_FILTERS.map((opt) => (
              <Chip
                key={opt.id}
                active={task === opt.id}
                size="sm"
                onClick={() => setTask(opt.id)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Minimum Data Sensitivity
          </span>
          <div role="group" aria-label="Filter by data sensitivity" className="flex flex-wrap gap-1.5">
            {SENSITIVITY_FILTERS.map((opt) => (
              <Chip
                key={opt.id}
                active={sensitivity === opt.id}
                size="sm"
                onClick={() => setSensitivity(opt.id)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      {/* Comparison Cards */}
      {filtered.length === 0 ? (
        <Card variant="default" padding="md">
          <EmptyState
            icon={<Bot className="h-5 w-5 text-purple-300" aria-hidden="true" />}
            title="No platform tiers match your filters"
            description="Try relaxing the task or sensitivity threshold to compare available options."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setTask("all");
                  setSensitivity("all");
                }}
              >
                Reset Filters
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filtered.map((profile) => (
            <PlatformPolicyCard key={profile.id} profile={profile} />
          ))}
        </div>
      )}

      {/* Safer Alternative Comparison + Redacted Prompt Handoff */}
      <section aria-labelledby="ai-handoff-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="ai-handoff-heading" className="text-base font-semibold text-text-primary">
            Safer Alternatives &amp; Redacted Prompt Handoff
          </h2>
          <p className="text-xs text-text-secondary">
            Paste a draft prompt below to preview Agent 5 redaction before switching to a lower-retention AI tier.
          </p>
          <Textarea
            value={draftPrompt}
            onChange={(e) => setDraftPrompt(e.target.value)}
            rows={3}
            aria-label="Draft prompt for redacted AI handoff"
            placeholder="Paste draft prompt to sanitize before switching AI platforms..."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {recommendedCompareItems.slice(0, 4).map((item) => (
            <AiAlternativeCompareCard
              key={`compare-${item.platformId}`}
              item={item}
              onPrepareHandoff={(selected) => setHandoffTarget(selected)}
            />
          ))}
        </div>
      </section>

      <RedactedHandoffModal
        open={Boolean(handoffTarget)}
        targetPlatformName={handoffTarget?.platformName ?? "Selected AI Platform"}
        redactedPrompt={sanitizedPreview.redactedPrompt}
        redactedCount={sanitizedPreview.redactedCount}
        entitiesMasked={sanitizedPreview.entitiesMasked}
        onClose={() => setHandoffTarget(null)}
      />

      <EvidenceDisclaimer
        title="Policy Snapshot Disclaimer"
        notes={[
          "Policy summaries shown here are representative reference snapshots — always confirm your active vendor DPA, regional terms, and workspace settings.",
          "Source dates reflect sample snapshot metadata until live policy feeds are connected.",
        ]}
      />
    </div>
  );
}
