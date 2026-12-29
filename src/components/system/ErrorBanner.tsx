"use client";

import { AlertTriangle, WifiOff, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApiErrorShape } from "@/lib/api/contracts";
import { RetryButton } from "./RetryButton";

export interface ErrorBannerProps {
  error?: ApiErrorShape | null;
  title?: string;
  message?: string;
  offline?: boolean;
  isRetrying?: boolean;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({
  error,
  title,
  message,
  offline = false,
  isRetrying = false,
  onRetry,
  onDismiss,
  className,
}: ErrorBannerProps) {
  const resolvedMessage = message ?? error?.message ?? "Something went wrong.";
  const resolvedTitle =
    title ??
    (offline
      ? "Offline Mode — Using Cached Preview"
      : error?.code === "VALIDATION_ERROR"
        ? "API Schema Validation Failed"
        : error?.code === "TIMEOUT"
          ? "Security API Request Timed Out"
          : "Request Failed");

  const canRetry = Boolean(onRetry && (error?.retryable ?? true));

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between",
        offline ? "offline-banner" : "error-banner",
        className
      )}
    >
      <div className="flex items-start gap-3">
        {offline ? (
          <WifiOff
            className="mt-0.5 h-4 w-4 shrink-0 text-warning-400"
            aria-hidden="true"
          />
        ) : (
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-danger-400"
            aria-hidden="true"
          />
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold text-text-primary">
            {resolvedTitle}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
            {resolvedMessage}
          </p>
          {error?.details && (
            <p className="mt-1 font-mono text-[10px] text-text-muted">
              {error.details}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
        {canRetry && onRetry && (
          <RetryButton
            onRetry={onRetry}
            isRetrying={isRetrying}
            variant={offline ? "secondary" : "outline"}
          />
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error banner"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
