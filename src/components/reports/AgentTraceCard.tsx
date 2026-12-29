import { CheckCircle2, HelpCircle, MinusCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportAgentTrace } from "@/lib/api/contracts";
import { Card } from "@/components/ui";

const TRACE_CLASSES: Record<ReportAgentTrace["status"], string> = {
  complete: "step-state-complete",
  skipped: "step-state-skipped",
  unknown: "step-state-unknown",
  error: "step-state-error",
};

function renderTraceIcon(status: ReportAgentTrace["status"]) {
  if (status === "complete") return <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />;
  if (status === "skipped") return <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />;
  if (status === "error") return <XCircle className="h-3.5 w-3.5" aria-hidden="true" />;
  return <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />;
}

export interface AgentTraceCardProps {
  trace: ReportAgentTrace[];
}

export function AgentTraceCard({ trace }: AgentTraceCardProps) {
  return (
    <Card variant="default" padding="md">
      <h2 className="border-b border-border-subtle pb-3 text-base font-semibold text-text-primary">
        Multi-Agent Execution Trace
      </h2>
      <div className="mt-4 flex flex-col gap-2.5">
        {trace.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-elevated px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                    TRACE_CLASSES[item.status]
                  )}
                >
                  {renderTraceIcon(item.status)}
                  {item.status}
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  {item.agent}
                </span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">{item.finding}</p>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-text-muted tabular-nums">
              {item.durationMs} ms
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
