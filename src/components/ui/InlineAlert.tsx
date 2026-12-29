import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertSeverity } from "@/types/app";

const SEVERITY_CLASSES: Record<AlertSeverity, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  info: "severity-info",
};

const SEVERITY_ICONS: Record<AlertSeverity, React.ReactNode> = {
  critical: <ShieldAlert className="h-4 w-4" aria-hidden="true" />,
  high: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  medium: <AlertCircle className="h-4 w-4" aria-hidden="true" />,
  low: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
  info: <Info className="h-4 w-4" aria-hidden="true" />,
};

export interface InlineAlertProps extends React.HTMLAttributes<HTMLDivElement> {
  severity?: AlertSeverity;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
}

export function InlineAlert({
  severity = "info",
  title,
  onDismiss,
  className,
  children,
  ...props
}: InlineAlertProps) {
  const isUrgent = severity === "critical" || severity === "high";

  return (
    <div
      role={isUrgent ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed",
        SEVERITY_CLASSES[severity],
        className
      )}
      {...props}
    >
      <span className="mt-0.5 shrink-0">{SEVERITY_ICONS[severity]}</span>
      <div className="min-w-0 flex-1">
        {title && (
          <p className="font-semibold text-text-primary">{title}</p>
        )}
        <div className={cn(title && "mt-0.5 opacity-95")}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-80 transition-opacity hover:opacity-100 focus-ring"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
