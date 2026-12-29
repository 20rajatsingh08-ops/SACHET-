import { INCIDENT_GUARDRAIL_NOTICE } from "@/data/incidents";
import type { IncidentPlaybookStep } from "@/lib/api/contracts";
import { InlineAlert } from "@/components/ui";
import { PlaybookStepCard } from "./PlaybookStepCard";

export interface PlaybookStepperProps {
  steps: IncidentPlaybookStep[];
  resource?: { label: string; href: string };
  onToggleStep: (stepId: string) => void;
}

export function PlaybookStepper({
  steps,
  resource,
  onToggleStep,
}: PlaybookStepperProps) {
  const doneCount = steps.filter((s) => s.status === "done").length;
  const pct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-text-primary">
          Recovery Playbook
        </span>
        <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
          {doneCount}/{steps.length} complete ({pct}%)
        </span>
      </div>

      <div
        aria-hidden="true"
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className="h-full rounded-full bg-gradient-brand transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-col gap-2.5">
        {steps.map((step, index) => (
          <PlaybookStepCard
            key={step.id}
            step={step}
            index={index}
            resource={index === steps.length - 1 ? resource : undefined}
            onToggle={onToggleStep}
          />
        ))}
      </div>

      <InlineAlert severity="info" title="Manual Action Guardrail">
        {INCIDENT_GUARDRAIL_NOTICE}
      </InlineAlert>
    </div>
  );
}
