import { ScrollFlowSection } from "@/components/effects/ScrollFlowSection";
import {
  AgentSystemSection,
  CapabilitiesSection,
  ChromeProtectionSection,
  CtaBannerSection,
  HeroSection,
  PrivacySplitSection,
  SecurityAnalyticsSection,
  SecurityCheckFlowSection,
  TrustEvidenceSection,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      {/* Clean Editorial Hero + Embedded Check Anything Bar */}
      <HeroSection />

      {/* 8-Card Capabilities / Core Modules 3D Ring */}
      <ScrollFlowSection>
        <CapabilitiesSection />
      </ScrollFlowSection>

      {/* 3-Step Horizontal Security Check Flow */}
      <ScrollFlowSection>
        <SecurityCheckFlowSection />
      </ScrollFlowSection>

      {/* 12-Agent Intelligence System Matrix Showcase */}
      <ScrollFlowSection>
        <AgentSystemSection />
      </ScrollFlowSection>

      {/* Privacy & Data Leakage Interactive Split */}
      <ScrollFlowSection>
        <PrivacySplitSection />
      </ScrollFlowSection>

      {/* Chrome Protection (Manifest V3) Split */}
      <ScrollFlowSection>
        <ChromeProtectionSection />
      </ScrollFlowSection>

      {/* Security Analytics Dashboard Preview */}
      <ScrollFlowSection>
        <SecurityAnalyticsSection />
      </ScrollFlowSection>

      {/* 4-Card Trust & Evidence Strip */}
      <ScrollFlowSection>
        <TrustEvidenceSection />
      </ScrollFlowSection>

      {/* Bottom Glow-Border CTA Banner */}
      <ScrollFlowSection>
        <CtaBannerSection />
      </ScrollFlowSection>
    </>
  );
}
