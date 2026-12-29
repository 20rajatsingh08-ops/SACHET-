import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  MinusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentStep } from "@/types/app";

const STATE_CLASSES: Record<AgentStep["status"], string> = {
  pending: "step-state-pending",
  running: "step-state-running",
  complete: "step-state-complete",
  skipped: "step-state-skipped",
  error: "step-state-error",
  unknown: "step-state-unknown",
};

const STATE_LABELS: Record<AgentStep["status"], string> = {
  pending: "Pending",
  running: "Running",
  complete: "Complete",
  skipped: "Skipped",
  error: "Error",
  unknown: "Unknown",
};

function renderStateIcon(status: AgentStep["status"]) {
  switch (status) {
    case "running":
      return <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;
    case "complete":
      return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
    case "skipped":
      return <MinusCircle className="h-4 w-4" aria-hidden="true" />;
    case "error":
      return <AlertCircle className="h-4 w-4" aria-hidden="true" />;
    case "unknown":
      return <HelpCircle className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Clock className="h-4 w-4" aria-hidden="true" />;
  }
}

export interface AgentStepRowProps {
  step: AgentStep;
  agentLabel: string;
  isLast?: boolean;
}

export function AgentStepRow({
  step,
  agentLabel,
  isLast = false,
}: AgentStepRowProps) {
  return (
    <div className="relative flex gap-3.5">
      {/* Vertical connector line */}
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
            STATE_CLASSES[step.status]
          )}
        >
          {renderStateIcon(step.status)}
        </span>
        {!isLast && (
          <span
            aria-hidden="true"
            className="my-1 w-0.5 flex-1 rounded-full transition-colors duration-300"
            style={{
              backgroundColor:
                step.status === "complete" || step.status === "skipped"
                  ? "var(--tracker-connector-active)"
                  : "var(--tracker-connector)",
            }}
          />
        )}
      </div>

      {/* Step Content */}
      <div className={cn("min-w-0 flex-1", !isLast && "pb-5")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
                {step.code}
              </span>
              <h3 className="text-sm font-semibold text-text-primary">
                {step.name}
              </h3>
            </div>
            <p className="font-mono text-[11px] text-cyan-300/90">
              {agentLabel}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {step.durationMs !== undefined && step.status !== "pending" && step.status !== "running" && (
              <span className="font-mono text-[11px] text-text-muted tabular-nums">
                {step.durationMs} ms
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                STATE_CLASSES[step.status]
              )}
            >
              {STATE_LABELS[step.status]}
            </span>
          </div>
        </div>

        {step.message && (
          <p className="mt-1.5 rounded-lg border border-border-subtle bg-bg-elevated/80 px-3 py-2 text-xs leading-relaxed text-text-secondary">
            {step.message}
          </p>
        )}
      </div>
    </div>
  );
}
