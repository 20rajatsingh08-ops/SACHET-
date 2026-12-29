import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

export interface AuthCardProps {
  badge?: string;
  badgeVariant?: BadgeVariant;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  maxWidth?: "md" | "lg" | "2xl";
  className?: string;
  children: React.ReactNode;
}

const WIDTH_CLASSES = {
  md: "max-w-md",
  lg: "max-w-lg",
  "2xl": "max-w-2xl",
};

export function AuthCard({
  badge,
  badgeVariant = "cyan",
  title,
  subtitle,
  footer,
  maxWidth = "md",
  className,
  children,
}: AuthCardProps) {
  return (
    <div
      className={cn(
        "auth-card relative w-full overflow-hidden rounded-2xl",
        WIDTH_CLASSES[maxWidth],
        className
      )}
    >
      {/* Top gradient highlight rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-brand opacity-80"
      />

      <div className="p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-2">
          {badge && (
            <Badge variant={badgeVariant} size="sm" dot className="w-fit">
              {badge}
            </Badge>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm leading-relaxed text-text-secondary">
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>

      {footer && (
        <div className="border-t border-border-subtle bg-bg-elevated/60 px-6 py-4 text-center text-xs text-text-secondary sm:px-8">
          {footer}
        </div>
      )}
    </div>
  );
}
