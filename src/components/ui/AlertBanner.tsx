import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertBannerVariant =
  | "danger"
  | "warning"
  | "cyan"
  | "purple"
  | "success";

const VARIANT_CLASSES: Record<AlertBannerVariant, string> = {
  danger: "bg-danger-soft/75 border-border-danger text-text-primary",
  warning: "bg-warning-soft/75 border-border-warning text-text-primary",
  cyan: "bg-cyan-soft/75 border-border-cyan text-text-primary",
  purple: "bg-purple-soft/75 border-border-purple text-text-primary",
  success: "bg-success-soft/75 border-border-success text-text-primary",
};

const ICON_CLASSES: Record<AlertBannerVariant, string> = {
  danger: "text-danger-400",
  warning: "text-warning-400",
  cyan: "text-cyan-300",
  purple: "text-purple-300",
  success: "text-success-400",
};

const DEFAULT_ICONS: Record<AlertBannerVariant, React.ReactNode> = {
  danger: <ShieldAlert className="h-5 w-5" aria-hidden="true" />,
  warning: <AlertTriangle className="h-5 w-5" aria-hidden="true" />,
  cyan: <Info className="h-5 w-5" aria-hidden="true" />,
  purple: <Sparkles className="h-5 w-5" aria-hidden="true" />,
  success: <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
};

export interface AlertBannerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertBannerVariant;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export function AlertBanner({
  variant = "cyan",
  title,
  description,
  icon,
  actions,
  className,
  ...props
}: AlertBannerProps) {
  return (
    <div
      role={variant === "danger" || variant === "warning" ? "alert" : "status"}
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <span className={cn("mt-0.5 shrink-0", ICON_CLASSES[variant])}>
          {icon ?? DEFAULT_ICONS[variant]}
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold leading-snug text-text-primary">
            {title}
          </h4>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 pl-8">{actions}</div>
      )}
    </div>
  );
}
