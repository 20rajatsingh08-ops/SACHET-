import type { IconBoxTone } from "@/components/ui";

export type TrustIconKey = "confidence" | "citations" | "limitations" | "privacy";

export interface TrustEvidenceItem {
  id: string;
  title: string;
  summary: string;
  detail: string;
  badge: string;
  icon: TrustIconKey;
  tone: IconBoxTone;
}

export const TRUST_EVIDENCE_ITEMS: TrustEvidenceItem[] = [
  {
    id: "confidence",
    title: "Calibrated Confidence",
    summary:
      "Every verdict pairs a 0–100 trust score with model agreement bands instead of vague pass/fail labels.",
    detail: "Agreement score surfaced",
    badge: "Transparent",
    icon: "confidence",
    tone: "cyan",
  },
  {
    id: "citations",
    title: "Verifiable Citations",
    summary:
      "Flagged risks link directly to the matched signals — domain lineage, header mismatches, or artifact cues.",
    detail: "Evidence-first output",
    badge: "Auditable",
    icon: "citations",
    tone: "accent",
  },
  {
    id: "limitations",
    title: "Explicit Unknowns",
    summary:
      "When context is incomplete or obfuscated, SACHET clearly marks uncertainty and recommends safe escalation.",
    detail: "No false certainty",
    badge: "Honest AI",
    icon: "limitations",
    tone: "warning",
  },
  {
    id: "privacy-controls",
    title: "Privacy-First Controls",
    summary:
      "Zero-retention screening, client-side PII masking, and opt-in telemetry keep your data under your control.",
    detail: "User-owned policies",
    badge: "Zero Retention",
    icon: "privacy",
    tone: "success",
  },
];

export const FINAL_CTA_CONTENT = {
  badge: "Ready to Defend",
  title: "Take Control of Your Digital Safety",
  description:
    "Screen suspicious links, verify synthetic media, protect sensitive prompts, and give your team clear, evidence-backed security guidance in seconds.",
  primaryCta: {
    label: "Start Free Security Check",
    href: "#check-anything",
  },
  secondaryCta: {
    label: "Explore Platform Modules",
    href: "#platform",
  },
  footnote: "No credit card required · Works across 8 modalities · Zero data retention",
} as const;
