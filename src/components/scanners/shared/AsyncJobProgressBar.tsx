import { Loader2, Radio, StopCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ASYNC_TRANSPORT_META } from "@/data/scanners";
import type { AsyncJobState, AsyncTransport } from "@/types/scanners";
import { Badge, Button, type BadgeVariant } from "@/components/ui";

const STATE_BADGE_MAP: Record<
  AsyncJobState,
  { label: string; variant: BadgeVariant; pulse?: boolean }
> = {
  idle: { label: "Idle", variant: "default" },
  queued: { label: "Queued", variant: "accent", pulse: true },
  running: { label: "Running", variant: "cyan", pulse: true },
  complete: { label: "Complete", variant: "success" },
  failed: { label: "Failed", variant: "danger" },
  canceled: { label: "Canceled", variant: "warning" },
  unknown: { label: "Unknown", variant: "warning" },
};

export interface AsyncJobProgressBarProps {
  taskId: string;
  transport: AsyncTransport;
  state: AsyncJobState;
  progress: number;
  message?: string;
  onCancel?: () => void;
  className?: string;
}

export function AsyncJobProgressBar({
  taskId,
  transport,
  state,
  progress,
  message,
  onCancel,
  className,
}: AsyncJobProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const transportMeta = ASYNC_TRANSPORT_META[transport];
  const stateMeta = STATE_BADGE_MAP[state];
  const isActive = state === "queued" || state === "running";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border-default bg-surface-1 p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={stateMeta.variant}
            size="sm"
            dot
            pulse={stateMeta.pulse}
          >
            {stateMeta.label}
          </Badge>

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--job-transport-border)] bg-[var(--job-transport-bg)] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary">
            <Radio className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            {transportMeta.label}
          </span>

          <span className="font-mono text-[10px] text-text-muted">
            ID: {taskId}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
            {clamped}%
          </span>
          {isActive && onCancel && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              leftIcon={<StopCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div
        aria-hidden="true"
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--job-track-bg)]"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-out",
            transportMeta.fillClass
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 text-text-secondary">
          {isActive && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" aria-hidden="true" />
          )}
          <span>{message ?? transportMeta.description}</span>
        </span>
      </div>
    </div>
  );
}
