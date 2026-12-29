"use client";

import { Check, Circle, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IncidentPlaybookStep } from "@/lib/api/contracts";

export interface PlaybookStepCardProps {
  step: IncidentPlaybookStep;
  index: number;
  resource?: { label: string; href: string };
  onToggle: (stepId: string) => void;
}

export function PlaybookStepCard({
  step,
  index,
  resource,
  onToggle,
}: PlaybookStepCardProps) {
  const isDone = step.status === "done";

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-3.5 transition-colors",
        isDone ? "playbook-done" : "playbook-todo"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(step.id)}
          aria-pressed={isDone}
          aria-label={`Mark step ${index + 1} ${isDone ? "incomplete" : "complete"}`}
          className={cn(
            "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-ring cursor-pointer",
            isDone
              ? "border-success-400 bg-success-500 text-text-inverse"
              : "border-border-strong bg-bg-elevated text-transparent hover:border-border-cyan"
          )}
        >
          {isDone ? (
            <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
          ) : (
            <Circle className="h-2.5 w-2.5" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-xs font-semibold",
              isDone ? "text-success-400 line-through" : "text-text-primary"
            )}
          >
            {index + 1}. {step.label}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
            {step.detail}
          </p>

          {resource && (
            <a
              href={resource.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
            >
              {resource.label}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
