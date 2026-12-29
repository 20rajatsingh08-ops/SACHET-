import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "cyan"
  | "accent"
  | "purple"
  | "danger"
  | "success"
  | "warning";

export type BadgeSize = "sm" | "md";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-surface-2 text-text-secondary border-border-default",
  cyan: "bg-cyan-soft text-cyan-300 border-border-cyan",
  accent: "bg-accent-soft text-accent-300 border-accent-500/35",
  purple: "bg-purple-soft text-purple-300 border-border-purple",
  danger: "bg-danger-soft text-danger-300 border-border-danger",
  success: "bg-success-soft text-success-400 border-border-success",
  warning: "bg-warning-soft text-warning-400 border-border-warning",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-text-muted",
  cyan: "bg-cyan-400",
  accent: "bg-accent-400",
  purple: "bg-purple-400",
  danger: "bg-danger-400",
  success: "bg-success-400",
  warning: "bg-warning-400",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[11px] leading-tight gap-1.5",
  md: "px-3 py-1 text-xs leading-tight gap-2",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  dot = false,
  pulse = false,
  icon,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-mono font-medium uppercase tracking-wider whitespace-nowrap",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                DOT_CLASSES[variant]
              )}
            />
          )}
          <span
            className={cn(
              "relative inline-flex h-1.5 w-1.5 rounded-full",
              DOT_CLASSES[variant]
            )}
          />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
