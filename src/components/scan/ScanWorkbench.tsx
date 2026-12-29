"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";
import type { ModalityId } from "@/data/home";
import {
  PIPELINE_STEPS,
  buildMockPipelinePlan,
  type ScanResultPreview,
} from "@/data/scan";
import type { AgentStep } from "@/types/app";
import { Badge, Card } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { AgentExecutionTracker } from "./AgentExecutionTracker";
import { DemoReplaySelector } from "./DemoReplaySelector";
import { ScanResultPreviewCard } from "./ScanResultPreviewCard";
import { UniversalScanForm } from "./UniversalScanForm";

function createInitialSteps(): AgentStep[] {
  return PIPELINE_STEPS.map((step) => ({
    id: step.id,
    code: step.code,
    name: step.name,
    status: "pending",
  }));
}

export function ScanWorkbench() {
  const [modality, setModality] = React.useState<ModalityId>("url");
  const [value, setValue] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [hasStarted, setHasStarted] = React.useState(false);
  const [isRunning, setIsRunning] = React.useState(false);
  const [steps, setSteps] = React.useState<AgentStep[]>(createInitialSteps);
  const [result, setResult] = React.useState<ScanResultPreview | null>(null);

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleReset = () => {
    clearTimers();
    setIsRunning(false);
    setHasStarted(false);
    setValue("");
    setFile(null);
    setSteps(createInitialSteps());
    setResult(null);
  };

  const handleCancel = () => {
    clearTimers();
    setIsRunning(false);
    setSteps((prev) =>
      prev.map((step) =>
        step.status === "running"
          ? {
              ...step,
              status: "unknown",
              message: "Execution canceled before agent completed.",
            }
          : step
      )
    );
  };

  const handleModalityChange = (next: ModalityId) => {
    clearTimers();
    setModality(next);
    setFile(null);
    setIsRunning(false);
    setResult(null);
    setHasStarted(false);
    setSteps(createInitialSteps());
  };

  const handleLoadSample = (nextModality: ModalityId, sampleValue: string) => {
    clearTimers();
    setModality(nextModality);
    setFile(null);
    setValue(sampleValue);
    setIsRunning(false);
    setResult(null);
    setHasStarted(false);
    setSteps(createInitialSteps());
  };

  const handleRunScan = () => {
    clearTimers();
    const plan = buildMockPipelinePlan(modality, value, file?.name ?? null);

    setHasStarted(true);
    setIsRunning(true);
    setResult(null);
    setSteps(createInitialSteps());

    const stepDuration = 650;

    PIPELINE_STEPS.forEach((template, idx) => {
      const startDelay = idx * stepDuration;
      const doneDelay = startDelay + stepDuration - 120;

      // Mark step running
      timersRef.current.push(
        setTimeout(() => {
          setSteps((prev) =>
            prev.map((step) =>
              step.id === template.id
                ? { ...step, status: "running", message: template.description }
                : step
            )
          );
        }, startDelay)
      );

      // Mark step complete / skipped / unknown
      timersRef.current.push(
        setTimeout(() => {
          const outcome = plan.steps[template.id];
          setSteps((prev) =>
            prev.map((step) =>
              step.id === template.id
                ? {
                    ...step,
                    status: outcome?.status ?? "complete",
                    durationMs: outcome?.durationMs ?? 120,
                    message: outcome?.summary ?? "Completed successfully.",
                  }
                : step
            )
          );

          if (idx === PIPELINE_STEPS.length - 1) {
            setIsRunning(false);
            setResult(plan.result);
          }
        }, doneDelay)
      );
    });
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
