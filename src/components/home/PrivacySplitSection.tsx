import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { PRIVACY_CHECKLIST } from "@/data/features";
import { Badge, ButtonLink, IconBox } from "@/components/ui";
import { Section } from "@/components/layout";
import { PrivacyRedactionCard } from "./PrivacyRedactionCard";

export function PrivacySplitSection() {
  return (
    <Section id="privacy" spacing="md" surface="base" borderedBottom>
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Checklist + CTA */}
        <div className="flex flex-col items-start lg:col-span-5">
          <Badge
            variant="purple"
            dot
            icon={<Lock className="h-3 w-3" aria-hidden="true" />}
          >
            Privacy &amp; Data Leakage
          </Badge>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            Stop Sensitive Data{" "}
            <span className="text-gradient-brand">Before It Leaves</span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            Automatically redact PII, API tokens, and financial records inside
            prompts, emails, and support tickets before they ever touch external
            AI models.
          </p>

          <ul className="mt-6 flex flex-col gap-3.5">
            {PRIVACY_CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <IconBox tone="success" size="sm" className="mt-0.5">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </IconBox>
                <span className="text-sm leading-relaxed text-text-secondary">
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="#check-anything"
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Test Privacy Shield
            </ButtonLink>
            <ButtonLink href="#analytics" variant="ghost" size="md">
              See Telemetry
            </ButtonLink>
          </div>
        </div>

        {/* Right: Interactive Redaction & Policy Preview Card */}
        <div className="lg:col-span-7">
          <PrivacyRedactionCard />
        </div>
      </div>
    </Section>
  );
}
