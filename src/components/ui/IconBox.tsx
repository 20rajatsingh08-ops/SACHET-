import * as React from "react";
import { cn } from "@/lib/utils";

export type IconBoxTone =
  | "cyan"
  | "accent"
  | "purple"
  | "danger"
  | "success"
  | "warning"
  | "neutral";

export type IconBoxSize = "sm" | "md" | "lg";

const TONE_CLASSES: Record<IconBoxTone, string> = {
  cyan: "bg-cyan-soft text-cyan-300 border-border-cyan",
  accent: "bg-accent-soft text-accent-300 border-accent-500/35",
  purple: "bg-purple-soft text-purple-300 border-border-purple",
  danger: "bg-danger-soft text-danger-300 border-border-danger",
  success: "bg-success-soft text-success-400 border-border-success",
  warning: "bg-warning-soft text-warning-400 border-border-warning",
  neutral: "bg-surface-2 text-text-secondary border-border-default",
};

const GLOW_CLASSES: Record<IconBoxTone, string> = {
  cyan: "shadow-glow-cyan",
  accent: "shadow-glow-accent",
  purple: "shadow-glow-purple",
  danger: "shadow-glow-danger",
  success: "",
  warning: "",
  neutral: "",
};

const SIZE_CLASSES: Record<IconBoxSize, string> = {
  sm: "h-[var(--icon-box-sm)] w-[var(--icon-box-sm)]",
  md: "h-[var(--icon-box-md)] w-[var(--icon-box-md)]",
  lg: "h-[var(--icon-box-lg)] w-[var(--icon-box-lg)]",
};

export interface IconBoxProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: IconBoxTone;
  size?: IconBoxSize;
  glow?: boolean;
}

export function IconBox({
  tone = "cyan",
  size = "md",
  glow = false,
  className,
  children,
  ...props
}: IconBoxProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[var(--icon-box-radius)] border transition-all duration-200",
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        glow && GLOW_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
