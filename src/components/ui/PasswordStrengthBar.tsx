import * as React from "react";
import { cn } from "@/lib/utils";

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  colorVar: string;
  hint: string;
}

export function evaluatePasswordStrength(value: string): PasswordStrengthResult {
  if (!value) {
    return {
      score: 0,
      label: "",
      colorVar: "var(--surface-3)",
      hint: "Use 8+ chars with upper/lowercase, number, and symbol.",
    };
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) {
    return {
      score: 1,
      label: "Weak",
      colorVar: "var(--strength-weak)",
      hint: "Add more length, mixed case, or symbols.",
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: "Fair",
      colorVar: "var(--strength-fair)",
      hint: "Try adding a number or special character.",
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: "Good",
      colorVar: "var(--strength-good)",
      hint: "Solid password — a symbol makes it stronger.",
    };
  }
  return {
    score: 4,
    label: "Strong",
    colorVar: "var(--strength-strong)",
    hint: "Great password complexity.",
  };
}

export interface PasswordStrengthBarProps {
  value: string;
  showHint?: boolean;
  className?: string;
}

export function PasswordStrengthBar({
  value,
  showHint = false,
  className,
}: PasswordStrengthBarProps) {
  if (!value) return null;

  const strength = evaluatePasswordStrength(value);

  return (
    <div
      className={cn("flex flex-col gap-1.5", className)}
      aria-live="polite"
    >
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className="h-1.5 rounded-full transition-colors duration-200"
            style={{
              backgroundColor:
                segment <= strength.score
                  ? strength.colorVar
                  : "var(--surface-3)",
            }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span
          className="font-mono font-medium"
          style={{ color: strength.colorVar }}
        >
          Strength: {strength.label}
        </span>
        {showHint && (
          <span className="truncate text-text-muted">{strength.hint}</span>
        )}
      </div>
    </div>
  );
}
