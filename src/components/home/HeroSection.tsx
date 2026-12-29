"use client";

import { ArrowRight, CheckCircle2, Shield, Sparkles } from "lucide-react";
import { HERO_CONTENT } from "@/data/home";
import { Badge, ButtonLink } from "@/components/ui";
import { TechText } from "@/components/effects/TechText";
import { GhostCursor } from "@/components/effects/GhostCursor";
import { Section } from "@/components/layout";
import { CheckAnythingBar } from "./CheckAnythingBar";

export function HeroSection() {
  return (
    <Section
      spacing="none"
      surface="transparent"
      className="relative overflow-hidden bg-transparent pt-16 pb-14 sm:pt-20 md:pb-20 lg:pb-24"
    >
      {/* Hero-scoped WebGL2 GhostCursor smoke effect */}
      <GhostCursor
        size={88}
        trailLength={55}
        inertia={0.55}
        turbulence={0.45}
        drift={0.25}
        detail={0.9}
        brightness={0.62}
        bloomStrength={0.32}
        bloomRadius={1.0}
        bloomThreshold={0.05}
        grainIntensity={0.03}
        edgeIntensity={0.38}
        clickPuff={true}
        intro={false}
        theme="dark"
        mixBlendMode="screen"
        maxDevicePixelRatio={2}
        zIndex={0}
      />

      {/* Left-Aligned Editorial Hero */}
      <div className="relative z-10 isolate mx-auto max-w-7xl px-6 sm:px-8">
        <div className="flex max-w-3xl flex-col items-start pt-0 pb-10 text-left md:pb-12">
          <Badge
            variant="cyan"
            dot
            pulse
            icon={<Sparkles className="h-3 w-3" aria-hidden="true" />}
          >
            {HERO_CONTENT.badge}
          </Badge>

          <h1 className="sr-only">
            {HERO_CONTENT.headlineStart} {HERO_CONTENT.headlineAccent}
          </h1>

          <div
            className="mt-6 flex w-full flex-col items-start gap-1"
            aria-hidden="true"
          >
            <TechText
              text="Your Digital World."
              fontSize={52}
              colorToken="var(--text-primary)"
              accentToken="var(--cyan-400)"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={12}
              intro="none"
              clickKick
              guides={false}
              className="h-[46px] sm:h-[56px] lg:h-[64px]"
            />
            <TechText
              text="Protected by"
              fontSize={52}
              colorToken="var(--cyan-300)"
              accentToken="var(--accent-400)"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={12}
              intro="none"
              clickKick
              guides={false}
              className="h-[46px] sm:h-[56px] lg:h-[64px]"
            />
            <TechText
              text="Intelligence."
              fontSize={52}
              colorToken="var(--accent-400)"
              accentToken="var(--purple-400)"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={12}
              intro="none"
              clickKick
              guides={false}
              className="h-[46px] sm:h-[56px] lg:h-[64px]"
            />
          </div>

          <p className="mt-5 max-w-xl bg-transparent text-base leading-relaxed text-text-secondary sm:text-lg">
            {HERO_CONTENT.subcopy}
          </p>

          <div className="mt-8 flex w-full flex-wrap items-center justify-start gap-4 sm:w-auto">
            <ButtonLink
              href={HERO_CONTENT.primaryCta.href}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {HERO_CONTENT.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              href={HERO_CONTENT.secondaryCta.href}
              variant="secondary"
              size="lg"
              leftIcon={<Shield className="h-4 w-4 text-cyan-300" aria-hidden="true" />}
            >
              {HERO_CONTENT.secondaryCta.label}
            </ButtonLink>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 text-xs text-text-muted sm:text-sm">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-success-400"
              aria-hidden="true"
            />
            <span>{HERO_CONTENT.trustNote}</span>
          </p>
        </div>
      </div>

      {/* Embedded "Check Anything" Scanner Bar Directly Below Hero */}
      <div className="relative z-10 mx-auto mt-4 max-w-7xl px-6 sm:px-8 md:mt-8">
        <CheckAnythingBar />
      </div>
    </Section>
  );
}
