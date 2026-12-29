import * as React from "react";
import { cn } from "@/lib/utils";

export type CardVariant =
  | "default"
  | "elevated"
  | "glass"
  | "bordered"
  | "cyan"
  | "purple"
  | "danger";

export type CardPadding = "none" | "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-surface-1 border-border-subtle shadow-sm",
  elevated: "bg-surface-2 border-border-default shadow-md",
  glass: "glass-panel shadow-md",
  bordered: "bg-bg-elevated border-border-default",
  cyan: "bg-surface-1 border-border-cyan shadow-glow-cyan",
  purple: "bg-surface-1 border-border-purple shadow-glow-purple",
  danger: "bg-surface-1 border-border-danger shadow-glow-danger",
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  hoverable?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = "default",
      padding = "md",
      hoverable = false,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(
        "relative rounded-xl border transition-all duration-200",
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        hoverable &&
          "hover:-translate-y-0.5 hover:border-border-cyan hover:shadow-lg",
        className
      )}
      {...props}
    />
  )
);

Card.displayName = "Card";

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-1.5", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-lg font-semibold tracking-tight text-text-primary",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm leading-relaxed text-text-secondary", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("mt-4", className)} {...props} />
));
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "mt-6 flex items-center justify-between gap-3 border-t border-border-subtle pt-4",
      className
    )}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";
