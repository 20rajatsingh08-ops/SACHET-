import { Info, Network, ShieldCheck } from "lucide-react";
import { AGENT_SYSTEM_META, INTELLIGENCE_AGENTS } from "@/data/platform";
import { Badge, ButtonLink, IconBox } from "@/components/ui";
import { Section } from "@/components/layout";
import { AgentRow } from "./AgentRow";

export function AgentSystemSection() {
  const activeCount = INTELLIGENCE_AGENTS.filter(
    (agent) => agent.status !== "Standby"
  ).length;

  return (
    <Section
      id="threat-intel"
      spacing="md"
      surface="transparent"
    >
      <div className="agent-system-panel relative overflow-hidden rounded-2xl">
        {/* Top gradient highlight rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-px w-full bg-gradient-brand opacity-80"
        />

        {/* Showcase Header */}
        <div className="flex flex-col gap-6 border-b border-border-subtle p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Badge
              variant="purple"
              dot
              pulse
              icon={<Network className="h-3 w-3" aria-hidden="true" />}
            >
              {AGENT_SYSTEM_META.badge}
            </Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
              {AGENT_SYSTEM_META.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              {AGENT_SYSTEM_META.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface-1 px-3.5 py-2.5">
              <IconBox tone="success" size="sm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </IconBox>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  Agent Readiness
                </p>
                <p className="font-mono text-sm font-semibold text-success-400 tabular-nums">
                  {activeCount} / {INTELLIGENCE_AGENTS.length} Online
                </p>
              </div>
            </div>

            <ButtonLink href="#check-anything" variant="outline" size="sm">
              Test Consensus
            </ButtonLink>
          </div>
        </div>

        {/* Structured Multi-Column 12-Agent Matrix */}
        <div className="p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {INTELLIGENCE_AGENTS.map((agent) => (
              <AgentRow key={agent.id} agent={agent} />
            ))}
          </div>
        </div>

        {/* Disclaimer Footer */}
        <div className="agent-disclaimer-bar flex flex-col gap-2 px-6 py-4 text-xs leading-relaxed text-text-muted sm:flex-row sm:items-center sm:gap-3 sm:px-8">
          <Info
            className="h-4 w-4 shrink-0 text-cyan-400"
            aria-hidden="true"
          />
          <p>{AGENT_SYSTEM_META.disclaimer}</p>
        </div>
      </div>
    </Section>
  );
}
