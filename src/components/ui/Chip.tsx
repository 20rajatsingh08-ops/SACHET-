import * as React from "react";
import { cn } from "@/lib/utils";

export type ChipSize = "sm" | "md";

const SIZE_CLASSES: Record<ChipSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-3.5 text-sm gap-2",
};

export interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: React.ReactNode;
  size?: ChipSize;
}

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      className,
      active = false,
      icon,
      size = "sm",
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={active}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-full border font-medium transition-all duration-200 cursor-pointer select-none focus-ring disabled:pointer-events-none disabled:opacity-50",
          SIZE_CLASSES[size],
          active
            ? "border-[var(--chip-border-active)] bg-[var(--chip-bg-active)] text-[var(--chip-text-active)] shadow-glow-cyan"
            : "border-[var(--chip-border)] bg-[var(--chip-bg)] text-[var(--chip-text)] hover:border-[var(--chip-border-hover)] hover:bg-[var(--chip-bg-hover)] hover:text-text-primary",
          className
        )}
        {...props}
      >
        {icon && (
          <span
            className={cn(
              "shrink-0 transition-colors",
              active ? "text-cyan-300" : "text-text-muted"
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <span>{children}</span>
      </button>
    );
  }
);

Chip.displayName = "Chip";
