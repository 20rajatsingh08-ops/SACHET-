"use client";

import * as React from "react";
import {
  Activity,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { ANALYTICS_DATASETS, type AnalyticsRangeKey } from "@/data/features";
import { ButtonLink, ContainerScroll } from "@/components/ui";
import { Section, SectionHeader } from "@/components/layout";
import { StatTile } from "./StatTile";
import { AnalyticsChartFrame } from "./AnalyticsChartFrame";

export function SecurityAnalyticsSection() {
  const [range, setRange] = React.useState<AnalyticsRangeKey>("7d");
  const dataset = ANALYTICS_DATASETS[range];

  return (
    <Section id="analytics" spacing="md" surface="transparent">
      <ContainerScroll
        containerClassName="min-h-[34rem] md:min-h-[42rem] p-0 md:p-4"
        className="py-2 md:py-4"
        titleComponent={
          <SectionHeader
            badge="Security Analytics"
            badgeVariant="accent"
            title="Unified Threat Telemetry at a Glance"
            description="Track blocked campaigns, synthetic media surges, mean response speed, and trust score trends from a single token-driven analytics console."
          />
        }
      >
        {/* Summary KPI Row */}
        <div className="grid grid-cols-1 gap-3 p-2 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Threats Blocked"
            value={dataset.totalBlocked}
            delta={dataset.blockedDelta}
            tone="cyan"
            icon={<ShieldCheck className="h-3.5 w-3.5" />}
          />
          <StatTile
            label="Critical Prevented"
            value={dataset.criticalPrevented}
            delta="Auto-flagged"
            tone="danger"
            icon={<ShieldAlert className="h-3.5 w-3.5" />}
          />
          <StatTile
            label="Mean Response"
            value={dataset.meanResponse}
            delta="P95 < 240 ms"
            tone="success"
            icon={<Timer className="h-3.5 w-3.5" />}
          />
          <StatTile
            label="Avg Trust Score"
            value={`${dataset.trustAvg}/100`}
            delta="Healthy"
            tone="purple"
            icon={<Activity className="h-3.5 w-3.5" />}
          />
        </div>

        {/* Tokenized Dark Dashboard Frame */}
        <div className="mt-3 p-1">
          <AnalyticsChartFrame
            title="Threat Volume & Risk Trend"
            subtitle={`Rolling ${dataset.label} SACHET telemetry preview`}
            range={range}
            onRangeChange={setRange}
            points={dataset.points}
          />
        </div>
      </ContainerScroll>

      {/* Section CTA */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <ButtonLink
          href="#check-anything"
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Open Interactive Scanner
        </ButtonLink>
        <ButtonLink href="#platform" variant="secondary" size="lg">
          Explore All 8 Modules
        </ButtonLink>
      </div>
    </Section>
  );
}
