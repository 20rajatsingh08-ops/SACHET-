"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { CAPABILITY_MODULES, type CapabilityModule } from "@/data/platform";
import {
  CircularCarousel,
  type CircularCarouselItem,
} from "@/components/effects/CircularCarousel";
import { Section, SectionHeader } from "@/components/layout";
import { ButtonLink } from "@/components/ui";
import { CapabilityCard } from "./CapabilityCard";

const MODULE_ROUTE_MAP: Record<string, string> = {
  communication: "/scans/message",
  urls: "/scans/website",
  identity: "/scans/email",
  media: "/scans/media",
  privacy: "/privacy",
  advisor: "/ai-advisor",
  threat_intel: "/threat-intel",
  response: "/incidents",
};

export function CapabilitiesSection() {
  const [selectedModule, setSelectedModule] =
    React.useState<CapabilityModule>(CAPABILITY_MODULES[0]);

  const carouselItems: CircularCarouselItem[] = React.useMemo(
    () =>
      CAPABILITY_MODULES.map((mod) => ({
        id: mod.id,
        moduleId: mod.id,
        badge: mod.tag,
        title: mod.title,
        description: mod.description,
        metricLabel: mod.metricLabel,
        metricValue: mod.metricValue,
        href: MODULE_ROUTE_MAP[mod.icon] ?? "/scan",
        renderCard: () => <CapabilityCard module={mod} />,
      })),
    []
  );

  const selectedHref = MODULE_ROUTE_MAP[selectedModule.icon] ?? "/scan";

  return (
    <Section id="modules" spacing="md" surface="transparent">
      <SectionHeader
        align="center"
        badge="Core Capabilities"
        badgeVariant="cyan"
        title="Eight Modules. Full-Spectrum Defense."
        description="Every threat surface — from deceptive links and synthetic media to prompt injection and credential leaks — is covered by purpose-built protection modules."
      />

      {/* Wide 5-Card 3D CircularCarousel on Desktop & Tablet */}
      <div className="mt-10 hidden sm:block">
        <CircularCarousel
          items={carouselItems}
          preset="cylinder"
          intro="rise"
          cardWidth={430}
          aspectRatio={1.3}
          gap={22}
          captions
          focusOnClick
          onItemClick={(item) => {
            const found = CAPABILITY_MODULES.find((m) => m.id === item.id);
            if (found) setSelectedModule(found);
          }}
        />

        <div className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-1/75 px-4 py-3 backdrop-blur-sm">
          <div className="text-xs text-text-secondary">
            <span className="font-semibold text-text-primary">
              {selectedModule.title}
            </span>{" "}
            — {selectedModule.description}
          </div>
          <ButtonLink
            href={selectedHref}
            variant="secondary"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Launch Module
          </ButtonLink>
        </div>
      </div>

      {/* Responsive stacked cards on narrow mobile viewports (<640px) */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:hidden">
        {CAPABILITY_MODULES.map((module) => (
          <CapabilityCard key={module.id} module={module} />
        ))}
      </div>
    </Section>
  );
}
