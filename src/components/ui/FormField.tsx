import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  actionSlot?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  actionSlot,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {(label || actionSlot) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <label
              htmlFor={htmlFor}
              className="text-xs font-medium tracking-wide text-text-secondary"
            >
              {label}
              {required && (
                <span className="ml-0.5 text-danger-400" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {actionSlot && <div className="shrink-0">{actionSlot}</div>}
        </div>
      )}

      {children}

      {(error || hint) && (
        <p
          role={error ? "alert" : undefined}
          className={cn(
            "text-xs",
            error ? "text-danger-400" : "text-text-muted"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
