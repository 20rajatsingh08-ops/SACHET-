"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OnboardingStepMeta {
  id: string;
  label: string;
  subtitle: string;
}

export interface OnboardingStepperProps {
  steps: OnboardingStepMeta[];
  currentStep: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function OnboardingStepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: OnboardingStepperProps) {
  const progressPercent =
    steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 100;

  return (
    <nav aria-label="Onboarding progress" className={cn("w-full", className)}>
      {/* Progress bar */}
      <div
        aria-hidden="true"
        className="mb-4 h-1 w-full overflow-hidden rounded-full bg-[var(--auth-stepper-track)]"
      >
        <div
          className="stepper-fill h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((step, index) => {
          const isComplete = index < currentStep;
          const isActive = index === currentStep;
          const canClick = Boolean(onStepClick && index <= currentStep);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onStepClick?.(index)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all focus-ring sm:px-3.5 sm:py-2.5",
                  isActive
                    ? "border-[var(--auth-stepper-active-border)] bg-[var(--auth-stepper-active-bg)]"
                    : isComplete
                      ? "border-[var(--auth-stepper-done-border)] bg-[var(--auth-stepper-done-bg)] hover:opacity-90"
                      : "border-border-subtle bg-surface-1/60 opacity-70",
                  canClick ? "cursor-pointer" : "cursor-default"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-bold",
                    isActive
                      ? "border-cyan-300 bg-cyan-400 text-text-inverse"
                      : isComplete
                        ? "border-success-400 bg-success-500 text-text-inverse"
                        : "border-border-default bg-surface-2 text-text-muted"
                  )}
                >
                  {isComplete ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : index + 1}
                </span>

                <div className="hidden min-w-0 sm:block">
                  <p
                    className={cn(
                      "truncate text-xs font-semibold",
                      isActive ? "text-cyan-300" : isComplete ? "text-success-400" : "text-text-secondary"
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="truncate text-[10px] text-text-muted">
                    {step.subtitle}
                  </p>
                </div>
                <span className="truncate text-[11px] font-medium text-text-primary sm:hidden">
                  {step.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
