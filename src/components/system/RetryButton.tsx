"use client";

import { RefreshCw } from "lucide-react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

export interface RetryButtonProps {
  onRetry: () => void;
  isRetrying?: boolean;
  attempt?: number;
  maxAttempts?: number;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function RetryButton({
  onRetry,
  isRetrying = false,
  attempt,
  maxAttempts,
  label = "Retry",
  variant = "outline",
  size = "sm",
  className,
}: RetryButtonProps) {
  const attemptSuffix =
    attempt !== undefined && maxAttempts !== undefined && attempt > 0
      ? ` (${attempt}/${maxAttempts})`
      : "";

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={isRetrying}
      onClick={onRetry}
      leftIcon={
        <RefreshCw
          className={`h-3.5 w-3.5 ${isRetrying ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
      }
      className={className}
    >
      {isRetrying ? "Retrying…" : `${label}${attemptSuffix}`}
    </Button>
  );
}
