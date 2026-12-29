import type { IconBoxTone } from "@/components/ui";

export type CapabilityIconKey =
  | "communication"
  | "urls"
  | "identity"
  | "media"
  | "privacy"
  | "advisor"
  | "threat_intel"
  | "response";

export interface CapabilityModule {
  id: string;
  tag: string;
  title: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  icon: CapabilityIconKey;
  tone: IconBoxTone;
}

export const CAPABILITY_MODULES: CapabilityModule[] = [
  {
    id: "communication",
    tag: "Email & SMS",
    title: "Communication Shield",
    description:
      "Detects phishing emails, smishing texts, BEC impersonation, and urgency-driven social engineering lures.",
    metricLabel: "Catch Rate",
    metricValue: "99.6%",
    icon: "communication",
    tone: "cyan",
  },
  {
    id: "urls",
    tag: "Links & Domains",
    title: "URL & Redirect Scanner",
    description:
      "Inspects lookalike domains, hidden redirect chains, TLS certificates, and credential-harvesting pages.",
    metricLabel: "Avg Latency",
    metricValue: "85 ms",
    icon: "urls",
    tone: "accent",
  },
  {
    id: "identity",
    tag: "Auth & Access",
    title: "Identity Guard",
    description:
      "Flags account takeover anomalies, breached credential exposure, and suspicious OAuth token grants.",
    metricLabel: "Signals",
    metricValue: "42 checks",
    icon: "identity",
    tone: "purple",
  },
  {
    id: "media",
    tag: "Image, Audio, Video",
    title: "Synthetic Media Lab",
    description:
      "Screens images, voice notes, and video clips for GAN artifacts, vocoder smoothing, and lip-sync drift.",
    metricLabel: "Accuracy",
    metricValue: "99.4%",
    icon: "media",
    tone: "purple",
  },
  {
    id: "privacy",
    tag: "Zero Retention",
    title: "Privacy Monitor",
    description:
      "Redacts sensitive PII, audits third-party tracking exposure, and enforces data-minimization guardrails.",
    metricLabel: "Retention",
    metricValue: "0 sec",
    icon: "privacy",
    tone: "success",
  },
  {
    id: "advisor",
    tag: "AI Guidance",
    title: "AI Security Advisor",
    description:
      "Translates raw alerts into plain-language next steps, hardening checklists, and prompt-injection defenses.",
    metricLabel: "Playbooks",
    metricValue: "120+",
    icon: "advisor",
    tone: "cyan",
  },
  {
    id: "threat-intel",
    tag: "Live Feeds",
    title: "Global Threat Intel",
    description:
      "Correlates newly observed phishing kits, CVEs, malicious IPs, and zero-day campaign indicators in real time.",
    metricLabel: "Indicators",
    metricValue: "18M+",
    icon: "threat_intel",
    tone: "warning",
  },
  {
    id: "response",
    tag: "Containment",
    title: "Automated Response",
    description:
      "Generates actionable quarantine guidance, revoke steps, and escalation briefs the moment risk spikes.",
    metricLabel: "MTTR Drop",
    metricValue: "-78%",
    icon: "response",
    tone: "danger",
  },
];

export type FlowStepIconKey = "input" | "scan" | "report";

export interface SecurityCheckStep {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: FlowStepIconKey;
  tone: IconBoxTone;
}

export const SECURITY_CHECK_STEPS: SecurityCheckStep[] = [
  {
    id: "input",
    stepNumber: "01",
    title: "Input",
    subtitle: "Submit any suspicious artifact",
    description:
      "Paste a URL, email header, SMS message, document checksum, AI prompt, or media reference in one unified bar.",
    highlights: ["8 Modalities", "Client Pre-check"],
    icon: "input",
    tone: "cyan",
  },
  {
    id: "scan",
    stepNumber: "02",
    title: "Multi-Agent Scan",
    subtitle: "12 specialists analyze in parallel",
    description:
      "Specialized detection agents cross-check heuristics, domain lineage, linguistic cues, and synthetic artifacts together.",
    highlights: ["Parallel Inference", "Cross-Validation"],
    icon: "scan",
    tone: "purple",
  },
  {
    id: "report",
    stepNumber: "03",
    title: "Risk & Action Report",
    subtitle: "Clear verdict & next steps",
    description:
      "Receive a scored safety verdict, highlighted evidence markers, and prioritized containment actions in plain language.",
    highlights: ["0–100 Trust Score", "Guided Remediation"],
    icon: "report",
    tone: "success",
  },
];

export interface IntelligenceAgent {
  id: string;
  code: string;
  name: string;
  specialty: string;
  status: "Active" | "Verified" | "Standby";
  tone: IconBoxTone;
}

export const INTELLIGENCE_AGENTS: IntelligenceAgent[] = [
  {
    id: "phish-guard",
    code: "AG-01",
    name: "PhishGuard Agent",
    specialty: "Email, BEC & credential lure heuristics",
    status: "Active",
    tone: "cyan",
  },
  {
    id: "url-detective",
    code: "AG-02",
    name: "URL Detective",
    specialty: "Domain age, TLS chain & redirect mapping",
    status: "Active",
    tone: "accent",
  },
  {
    id: "sms-sentinel",
    code: "AG-03",
    name: "SMS Sentinel",
    specialty: "Smishing templates & short-link resolution",
    status: "Active",
    tone: "cyan",
  },
  {
    id: "deepfake-vision",
    code: "AG-04",
    name: "Deepfake Vision",
    specialty: "Image forensics & EXIF manipulation checks",
    status: "Verified",
    tone: "purple",
  },
  {
    id: "voice-shield",
    code: "AG-05",
    name: "VoiceShield Audio",
    specialty: "Vocoder artifacts & synthetic cadence detection",
    status: "Active",
    tone: "purple",
  },
  {
    id: "video-verifier",
    code: "AG-06",
    name: "Video Verifier",
    specialty: "Frame flicker & audio-visual lip-sync checks",
    status: "Verified",
    tone: "purple",
  },
  {
    id: "doc-inspector",
    code: "AG-07",
    name: "Document Inspector",
    specialty: "Macro scripts, payloads & double extensions",
    status: "Active",
    tone: "warning",
  },
  {
    id: "prompt-firewall",
    code: "AG-08",
    name: "Prompt Firewall",
    specialty: "LLM injection, jailbreak & secret exfiltration",
    status: "Active",
    tone: "danger",
  },
  {
    id: "identity-watch",
    code: "AG-09",
    name: "Identity Watch",
    specialty: "Token anomalies & credential breach matching",
    status: "Active",
    tone: "accent",
  },
  {
    id: "privacy-redactor",
    code: "AG-10",
    name: "Privacy Redactor",
    specialty: "PII minimization & zero-retention checks",
    status: "Verified",
    tone: "success",
  },
  {
    id: "intel-correlator",
    code: "AG-11",
    name: "Intel Correlator",
    specialty: "CVE, IOC & live campaign clustering",
    status: "Active",
    tone: "warning",
  },
  {
    id: "verdict-composer",
    code: "AG-12",
    name: "Verdict Composer",
    specialty: "Consensus scoring & guided remediation briefs",
    status: "Standby",
    tone: "success",
  },
];

export const AGENT_SYSTEM_META = {
  badge: "12-Agent Intelligence System",
  title: "Twelve Specialists. One Consensus Verdict.",
  description:
    "Rather than relying on a single black-box classifier, SACHET orchestrates 12 domain-specialized agents that independently inspect every signal before synthesizing your risk report.",
  disclaimer:
    "Disclaimer: Automated AI assessments provide probabilistic risk guidance to support human judgment and should not replace formal incident forensics, legal counsel, or regulatory compliance reviews.",
} as const;
