import { ArrowRight, Chrome, ShieldCheck } from "lucide-react";
import { CHROME_PROTECTION_FEATURES } from "@/data/features";
import { Badge, ButtonLink, IconBox } from "@/components/ui";
import { Section } from "@/components/layout";
import { BrowserWarningCard } from "./BrowserWarningCard";

export function ChromeProtectionSection() {
  return (
    <Section
      id="extension"
      spacing="md"
      surface="transparent"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Browser Warning Popup Mockup */}
        <div className="order-2 lg:order-1 lg:col-span-7">
          <BrowserWarningCard />
        </div>

        {/* Right: Manifest V3 Feature Bullets + Purple/Accent CTA */}
        <div className="order-1 flex flex-col items-start lg:order-2 lg:col-span-5">
          <Badge
            variant="purple"
            dot
            pulse
            icon={<Chrome className="h-3 w-3" aria-hidden="true" />}
          >
            Chrome Protection · Manifest V3
          </Badge>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            Block Phishing Tabs{" "}
            <span className="text-gradient-brand">Before You Click</span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            Lightweight browser defense warns against lookalike login portals,
            risky downloads, and suspicious redirects directly inside Chrome
            with minimal memory overhead.
          </p>

          <ul className="mt-6 flex flex-col gap-4">
            {CHROME_PROTECTION_FEATURES.map((feature) => (
              <li key={feature.id} className="flex items-start gap-3">
                <IconBox tone="purple" size="sm" className="mt-0.5">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </IconBox>
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {feature.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="#check-anything"
              variant="purple"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Add to Chrome (Preview)
            </ButtonLink>
            <ButtonLink href="#analytics" variant="outline" size="md">
              View Block Rates
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
