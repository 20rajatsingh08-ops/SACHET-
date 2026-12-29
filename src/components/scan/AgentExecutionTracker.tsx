import { StopCircle } from "lucide-react";
import { PIPELINE_STEPS } from "@/data/scan";
import type { AgentStep } from "@/types/app";
import { Badge, Button, Card } from "@/components/ui";
import { AgentStepRow } from "./AgentStepRow";

export interface AgentExecutionTrackerProps {
  steps: AgentStep[];
  isRunning: boolean;
  onCancel?: () => void;
}

export function AgentExecutionTracker({
  steps,
  isRunning,
  onCancel,
}: AgentExecutionTrackerProps) {
  const finishedCount = steps.filter(
    (s) =>
      s.status === "complete" ||
      s.status === "skipped" ||
      s.status === "unknown" ||
      s.status === "error"
  ).length;
  const progressPct =
    steps.length > 0 ? Math.round((finishedCount / steps.length) * 100) : 0;

  return (
    <Card variant="default" padding="md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">
              Multi-Agent Execution Pipeline
            </h2>
            <Badge
              variant={isRunning ? "cyan" : finishedCount === steps.length ? "success" : "default"}
              size="sm"
              dot
              pulse={isRunning}
            >
              {isRunning
                ? "Running"
                : finishedCount === steps.length
                  ? "Finished"
                  : "Standby"}
            </Badge>
          </div>
          <p className="mt-1 font-mono text-[11px] text-text-muted tabular-nums">
            {finishedCount} of {steps.length} agents completed · {progressPct}%
          </p>
        </div>

        {isRunning && onCancel && (
          <Button
            type="button"
            variant="danger"
            size="sm"
            leftIcon={<StopCircle className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
      </div>

      {/* Progress Bar */}
      <div
        aria-hidden="true"
        className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className="h-full rounded-full bg-gradient-brand transition-all duration-300 ease-out"
          style={{ width: `${isRunning && progressPct === 0 ? 10 : progressPct}%` }}
        />
      </div>

      {/* Pipeline Steps */}
      <div className="mt-5" role="status" aria-live="polite">
        {steps.map((step, index) => {
          const meta = PIPELINE_STEPS[index];
          return (
            <AgentStepRow
              key={step.id}
              step={step}
              agentLabel={meta?.agentLabel ?? "Agent"}
              isLast={index === steps.length - 1}
            />
          );
        })}
      </div>
    </Card>
  );
}
