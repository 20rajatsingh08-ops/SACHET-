import { ArrowRight, CheckCircle2, Shield, Sparkles } from "lucide-react";
import { FINAL_CTA_CONTENT } from "@/data/trust";
import { Badge, ButtonLink } from "@/components/ui";
import { Section } from "@/components/layout";

export function CtaBannerSection() {
  return (
    <Section id="cta" spacing="md" surface="base" showGrid>
      <div className="cta-banner-frame mx-auto max-w-5xl rounded-2xl">
        <div className="cta-banner-inner relative overflow-hidden rounded-[calc(var(--radius-2xl)-1px)] px-6 py-12 text-center sm:px-10 sm:py-14 md:px-16 md:py-16">
          {/* Subtle top specular accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-brand opacity-80"
          />

          <div className="relative z-[var(--z-content)] mx-auto flex max-w-2xl flex-col items-center">
            <Badge
              variant="cyan"
              dot
              pulse
              icon={<Sparkles className="h-3 w-3" aria-hidden="true" />}
            >
              {FINAL_CTA_CONTENT.badge}
            </Badge>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl md:text-5xl">
              {FINAL_CTA_CONTENT.title}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
              {FINAL_CTA_CONTENT.description}
            </p>

            <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <ButtonLink
                href={FINAL_CTA_CONTENT.primaryCta.href}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {FINAL_CTA_CONTENT.primaryCta.label}
              </ButtonLink>
              <ButtonLink
                href={FINAL_CTA_CONTENT.secondaryCta.href}
                variant="outline"
                size="lg"
                leftIcon={<Shield className="h-4 w-4" aria-hidden="true" />}
              >
                {FINAL_CTA_CONTENT.secondaryCta.label}
              </ButtonLink>
            </div>

            <p className="mt-6 inline-flex items-center gap-2 text-xs text-text-muted sm:text-sm">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-success-400"
                aria-hidden="true"
              />
              <span>{FINAL_CTA_CONTENT.footnote}</span>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
