import { CheckCircle2, Clock } from "lucide-react";
import type { IntelligenceAgent } from "@/data/platform";
import { Badge, IconBox, type BadgeVariant } from "@/components/ui";

const STATUS_BADGE_MAP: Record<IntelligenceAgent["status"], BadgeVariant> = {
  Active: "cyan",
  Verified: "success",
  Standby: "default",
};

export interface AgentRowProps {
  agent: IntelligenceAgent;
}

export function AgentRow({ agent }: AgentRowProps) {
  const isStandby = agent.status === "Standby";

  return (
    <div className="agent-row flex items-start justify-between gap-3 rounded-xl p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <IconBox tone={agent.tone} size="sm" className="mt-0.5">
          {isStandby ? (
            <Clock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
        </IconBox>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              {agent.code}
            </span>
            <h3 className="truncate text-sm font-semibold text-text-primary">
              {agent.name}
            </h3>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
            {agent.specialty}
          </p>
        </div>
      </div>

      <Badge
        variant={STATUS_BADGE_MAP[agent.status]}
        size="sm"
        dot
        pulse={agent.status === "Active"}
        className="mt-0.5 shrink-0"
      >
        {agent.status}
      </Badge>
    </div>
  );
}
