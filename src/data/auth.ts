import type {
  IntegrationStatus,
  OnboardingPreferences,
  ProtectionGoal,
  SessionState,
  User,
} from "@/types/app";

export const AUTH_STORAGE_KEY = "cyberguard_ai_mock_session_v1";

export const DEMO_USER: User = {
  id: "usr_demo_01",
  name: "Alex Morgan",
  email: "demo@cyberguard.ai",
  role: "analyst",
  organization: "SACHET Labs",
  avatarInitials: "AM",
  createdAt: "2026-11-12T09:30:00.000Z",
};

export const DEMO_CREDENTIALS_HINT = {
  email: "demo@cyberguard.ai",
  password: "password123",
  note: "Local mock auth accepts any valid email and 6+ character password.",
} as const;

export const DEFAULT_ONBOARDING_PREFERENCES: OnboardingPreferences = {
  role: "analyst",
  organization: "",
  goals: ["phishing", "deepfakes", "privacy"],
  modalities: ["url", "email", "sms", "prompt"],
  zeroRetention: true,
  emailDigest: true,
  browserAlerts: true,
};

export const EMPTY_SESSION: SessionState = {
  status: "unauthenticated",
  user: null,
  onboardingComplete: false,
  preferences: null,
  accessToken: null,
  lastAuthenticatedAt: null,
};

export interface GoalOption {
  id: ProtectionGoal;
  title: string;
  description: string;
  badge: string;
}

export const PROTECTION_GOAL_OPTIONS: GoalOption[] = [
  {
    id: "phishing",
    title: "Phishing & Link Defense",
    description: "Screen deceptive URLs, lookalike portals, and email/SMS lures.",
    badge: "Core",
  },
  {
    id: "deepfakes",
    title: "Synthetic Media Verification",
    description: "Detect manipulated images, cloned voices, and deepfake videos.",
    badge: "AI Lab",
  },
  {
    id: "privacy",
    title: "PII & Secret Redaction",
    description: "Prevent accidental leakage of keys, cards, and personal data.",
    badge: "Zero Trust",
  },
  {
    id: "prompts",
    title: "AI Prompt Security",
    description: "Audit LLM prompts for jailbreaks and instruction-override attacks.",
    badge: "LLM",
  },
  {
    id: "endpoints",
    title: "Document & Download Safety",
    description: "Catch double-extension payloads, risky scripts, and archives.",
    badge: "Files",
  },
  {
    id: "team_soc",
    title: "Team Monitoring & Alerts",
    description: "Centralize posture scoring, incident triage, and policy digests.",
    badge: "Team",
  },
];

export const DEFAULT_INTEGRATIONS: IntegrationStatus[] = [
  {
    id: "chrome-mv3",
    name: "Chrome Extension (MV3)",
    category: "browser",
    state: "connected",
    description: "Real-time lookalike domain and download protection.",
    lastSyncedAt: "2 min ago",
    eventsProcessed: 1248,
  },
  {
    id: "gmail-guard",
    name: "Workspace Email Shield",
    category: "email",
    state: "pending",
    description: "Header authentication and BEC phishing pre-screening.",
  },
  {
    id: "slack-alerts",
    name: "Slack Alert Relay",
    category: "messaging",
    state: "disconnected",
    description: "Route critical and high-severity alerts to your SOC channel.",
  },
  {
    id: "rest-api",
    name: "SACHET API Key",
    category: "api",
    state: "connected",
    description: "Programmatic multi-agent scanning for internal workflows.",
    lastSyncedAt: "Just now",
    eventsProcessed: 8420,
  },
];
