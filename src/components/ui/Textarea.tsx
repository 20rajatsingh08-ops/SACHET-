import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      hint,
      error,
      id,
      rows = 5,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const controlId = id ?? generatedId;
    const messageId = error || hint ? `${controlId}-message` : undefined;

    return (
      <div className={cn("flex w-full flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label
            htmlFor={controlId}
            className="text-xs font-medium tracking-wide text-text-secondary"
          >
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={controlId}
          rows={rows}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          className={cn(
            "w-full resize-y rounded-xl border bg-surface-1 px-3.5 py-3 text-sm leading-relaxed text-text-primary placeholder:text-text-muted transition-all duration-200 focus-ring disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-border-danger focus-visible:border-border-danger focus-visible:shadow-glow-danger"
              : "border-border-default hover:border-border-strong focus-visible:border-border-cyan",
            className
          )}
          {...props}
        />

        {(error || hint) && (
          <p
            id={messageId}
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
);

Textarea.displayName = "Textarea";
