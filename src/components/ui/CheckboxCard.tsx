"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./Badge";

export type CheckboxCardTone = "cyan" | "purple" | "success";

const ACTIVE_CLASSES: Record<CheckboxCardTone, string> = {
  cyan: "border-border-cyan bg-cyan-softer shadow-glow-cyan",
  purple: "border-border-purple bg-purple-soft/45 shadow-glow-purple",
  success: "border-border-success bg-success-soft/40",
};

const INDICATOR_ACTIVE_CLASSES: Record<CheckboxCardTone, string> = {
  cyan: "border-cyan-300 bg-cyan-400 text-text-inverse",
  purple: "border-purple-300 bg-purple-500 text-text-primary",
  success: "border-success-400 bg-success-500 text-text-inverse",
};

export interface CheckboxCardProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
  tone?: CheckboxCardTone;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function CheckboxCard({
  checked,
  onChange,
  title,
  description,
  badge,
  icon,
  tone = "cyan",
  disabled = false,
  id,
  className,
}: CheckboxCardProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "relative flex items-start gap-3 rounded-xl border p-4 transition-all duration-200 select-none cursor-pointer focus-within:border-border-cyan focus-within:shadow-[var(--shadow-focus-cyan)]",
        checked
          ? ACTIVE_CLASSES[tone]
          : "border-border-default bg-surface-1 hover:border-border-strong hover:bg-surface-2",
        disabled && "cursor-not-allowed opacity-55",
        className
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only"
      />

      {/* Custom visual checkbox */}
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          checked
            ? INDICATOR_ACTIVE_CLASSES[tone]
            : "border-border-strong bg-bg-elevated text-transparent"
        )}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-text-primary">
            {icon && <span className="shrink-0 text-cyan-300">{icon}</span>}
            <span>{title}</span>
          </span>
          {badge && (
            <Badge variant="default" size="sm">
              {badge}
            </Badge>
          )}
        </div>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {description}
          </p>
        )}
      </div>
    </label>
  );
}
