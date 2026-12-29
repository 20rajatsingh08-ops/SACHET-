import * as React from "react";
import { ArrowDown, ArrowRight, ShieldCheck } from "lucide-react";
import { SECURITY_CHECK_STEPS } from "@/data/platform";
import { ButtonLink } from "@/components/ui";
import { Section, SectionHeader } from "@/components/layout";
import { FlowStepTile } from "./FlowStepTile";

export function SecurityCheckFlowSection() {
  return (
    <Section
      id="solutions"
      spacing="md"
      surface="transparent"
    >
      <SectionHeader
        badge="How It Works"
        badgeVariant="purple"
        title="Three Steps From Suspicion to Clarity"
        description="A fast, repeatable workflow turns raw artifacts into evidence-backed risk decisions in under two seconds."
      />

      {/* Horizontal 3-Step Flow with Directional Connectors */}
      <div className="mt-12 flex flex-col items-stretch lg:flex-row lg:items-center lg:gap-3">
        {SECURITY_CHECK_STEPS.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex-1">
              <FlowStepTile step={step} />
            </div>

            {index < SECURITY_CHECK_STEPS.length - 1 && (
              <>
                {/* Desktop horizontal connector */}
                <div
                  aria-hidden="true"
                  className="hidden shrink-0 items-center lg:flex"
                >
                  <span className="step-connector-h h-0.5 w-6 rounded-full opacity-75" />
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-cyan bg-surface-2 text-cyan-300 shadow-glow-cyan">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                  <span className="step-connector-h h-0.5 w-6 rounded-full opacity-75" />
                </div>

                {/* Mobile vertical connector */}
                <div
                  aria-hidden="true"
                  className="my-2 flex flex-col items-center lg:hidden"
                >
                  <span className="step-connector-v h-4 w-0.5 rounded-full opacity-75" />
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border-cyan bg-surface-2 text-cyan-300">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </span>
                  <span className="step-connector-v h-4 w-0.5 rounded-full opacity-75" />
                </div>
              </>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Flow CTA */}
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <ButtonLink
          href="#check-anything"
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Run a Live Security Check
        </ButtonLink>
        <ButtonLink
          href="#threat-intel"
          variant="outline"
          size="lg"
          leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
        >
          Inspect the 12 Agents
        </ButtonLink>
      </div>
    </Section>
  );
}
