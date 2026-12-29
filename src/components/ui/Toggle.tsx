"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ToggleTone = "cyan" | "purple" | "danger";

const TRACK_ON_CLASSES: Record<ToggleTone, string> = {
  cyan: "bg-[var(--toggle-track-cyan)] border-cyan-300/60",
  purple: "bg-[var(--toggle-track-purple)] border-purple-300/60",
  danger: "bg-[var(--toggle-track-danger)] border-danger-300/60",
};

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  tone?: ToggleTone;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  tone = "cyan",
  disabled = false,
  id,
  className,
}: ToggleProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;

  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      {(label || description) && (
        <label
          htmlFor={controlId}
          className={cn(
            "flex min-w-0 flex-col cursor-pointer select-none",
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          {label && (
            <span className="text-sm font-medium text-text-primary">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-text-muted">{description}</span>
          )}
        </label>
      )}

      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : "Toggle setting"}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-all duration-200 cursor-pointer focus-ring disabled:cursor-not-allowed disabled:opacity-50",
          checked
            ? TRACK_ON_CLASSES[tone]
            : "bg-[var(--toggle-track-off)] border-[var(--toggle-border-off)]"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-4.5 w-4.5 rounded-full bg-[var(--toggle-thumb)] shadow-sm transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}
