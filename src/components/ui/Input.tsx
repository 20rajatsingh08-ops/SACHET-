import * as React from "react";
import { cn } from "@/lib/utils";

export type InputSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<InputSize, string> = {
  sm: "min-h-[40px] sm:min-h-[36px] h-10 sm:h-9 text-base sm:text-xs px-3",
  md: "min-h-[44px] sm:min-h-[40px] h-11 sm:h-10 text-base sm:text-sm px-3.5",
  lg: "h-12 text-base px-4",
};

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
  inputSize?: InputSize;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      hint,
      error,
      inputSize = "md",
      leftIcon,
      rightElement,
      id,
      type = "text",
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = error || hint ? `${inputId}-message` : undefined;

    return (
      <div className={cn("flex w-full flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium tracking-wide text-text-secondary"
          >
            {label}
          </label>
        )}

        <div className="relative flex w-full items-center">
          {leftIcon && (
            <span
              className="pointer-events-none absolute left-3 flex items-center text-text-muted"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            aria-invalid={Boolean(error)}
            aria-describedby={messageId}
            className={cn(
              "w-full rounded-lg border bg-surface-1 text-text-primary placeholder:text-text-muted transition-all duration-200 focus-ring disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-border-danger focus-visible:border-border-danger focus-visible:shadow-glow-danger"
                : "border-border-default hover:border-border-strong focus-visible:border-border-cyan",
              SIZE_CLASSES[inputSize],
              leftIcon && "pl-9",
              rightElement && "pr-11",
              className
            )}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-2 flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {(error || hint) && (
          <p
            id={messageId}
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

Input.displayName = "Input";
