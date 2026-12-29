"use client";

import type { AsyncTransport } from "@/types/scanners";
import { InlineAlert } from "@/components/ui";
import { RetryButton } from "@/components/system/RetryButton";

export interface StreamNoticeBannerProps {
  degraded: boolean;
  resumed: boolean;
  reconnectAttempt: number;
  activeTransport: AsyncTransport;
  preferredTransport: AsyncTransport;
  canRetry: boolean;
  onRetry: () => void;
}

export function StreamNoticeBanner({
  degraded,
  resumed,
  reconnectAttempt,
  activeTransport,
  preferredTransport,
  canRetry,
  onRetry,
}: StreamNoticeBannerProps) {
  if (!degraded && !resumed) return null;

  const fellBack = activeTransport !== preferredTransport;

  if (degraded) {
    return (
      <InlineAlert
        severity={fellBack ? "medium" : "high"}
        title={
          fellBack
            ? `Degraded Stream — Using ${activeTransport.toUpperCase()} Fallback`
            : reconnectAttempt > 0
              ? `Reconnecting Stream (Attempt ${reconnectAttempt})`
              : "Stream Connection Interrupted"
        }
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {fellBack
              ? `${preferredTransport.toUpperCase()} could not stay connected; progress is safely continuing via ${activeTransport.toUpperCase()}.`
              : "Live progress stream encountered a transient error. UI remains responsive."}
          </span>
          {canRetry && (
            <RetryButton onRetry={onRetry} label="Retry Scan" className="w-fit" />
          )}
        </div>
      </InlineAlert>
    );
  }

  return (
    <InlineAlert severity="info" title="Resumed Active Job">
      Reconnected to your in-flight media screening job after tab refresh.
    </InlineAlert>
  );
}
