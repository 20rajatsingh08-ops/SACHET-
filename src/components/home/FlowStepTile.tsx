import * as React from "react";
import { Cpu, FileCheck2, ScanLine } from "lucide-react";
import type { FlowStepIconKey, SecurityCheckStep } from "@/data/platform";
import { Badge, IconBox } from "@/components/ui";

const STEP_ICONS: Record<FlowStepIconKey, React.ReactNode> = {
  input: <ScanLine className="h-5 w-5" aria-hidden="true" />,
  scan: <Cpu className="h-5 w-5" aria-hidden="true" />,
  report: <FileCheck2 className="h-5 w-5" aria-hidden="true" />,
};

export interface FlowStepTileProps {
  step: SecurityCheckStep;
}

export function FlowStepTile({ step }: FlowStepTileProps) {
  return (
    <article className="step-tile relative flex h-full flex-col rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3">
        <IconBox tone={step.tone} size="lg" glow>
          {STEP_ICONS[step.icon]}
        </IconBox>
        <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-[var(--step-number-border)] bg-[var(--step-number-bg)] px-2.5 font-mono text-xs font-bold tracking-wider text-cyan-300">
          {step.stepNumber}
        </span>
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-tight text-text-primary">
        {step.title}
      </h3>
      <p className="mt-0.5 font-mono text-xs text-cyan-300">{step.subtitle}</p>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-text-secondary">
        {step.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
        {step.highlights.map((highlight) => (
          <Badge key={highlight} variant="default" size="sm">
            {highlight}
          </Badge>
        ))}
      </div>
    </article>
  );
}
