import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "purple";

export type ButtonSize = "sm" | "md" | "lg";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium rounded-lg border transition-all duration-200 cursor-pointer select-none focus-ring disabled:pointer-events-none disabled:opacity-50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-cyan-400 text-text-inverse border-cyan-300/60 hover:bg-cyan-300 hover:shadow-glow-cyan active:bg-cyan-500",
  secondary:
    "bg-surface-2 text-text-primary border-border-default hover:bg-surface-3 hover:border-border-strong",
  outline:
    "bg-transparent text-text-primary border-border-cyan hover:bg-cyan-soft hover:text-cyan-300 hover:shadow-glow-cyan",
  ghost:
    "bg-transparent text-text-secondary border-transparent hover:bg-surface-2/80 hover:text-text-primary",
  danger:
    "bg-danger-500 text-text-primary border-danger-400/50 hover:bg-danger-400 hover:shadow-glow-danger active:bg-danger-600",
  purple:
    "bg-purple-500 text-text-primary border-purple-400/50 hover:bg-purple-400 hover:shadow-glow-purple active:bg-purple-600",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[40px] sm:min-h-0 h-10 sm:h-9 px-3.5 text-xs tracking-wide",
  md: "min-h-[44px] sm:min-h-0 h-11 sm:h-10 px-4.5 text-sm",
  lg: "h-12 px-6 text-base",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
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
        disabled={disabled || isLoading}
        className={buttonVariants({ variant, size, fullWidth, className })}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";

export interface ButtonLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>,
    LinkProps,
    ButtonStyleOptions {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function ButtonLink({
  className,
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonVariants({ variant, size, fullWidth, className })}
      {...props}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </Link>
  );
}
