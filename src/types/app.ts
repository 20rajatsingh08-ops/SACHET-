import type { ModalityId } from "@/data/home";

export type AlertSeverity = "critical" | "high" | "medium" | "low" | "info";

export type AgentStepStatus =
  | "pending"
  | "running"
  | "complete"
  | "skipped"
  | "error"
  | "unknown";

export type ProtectionGoal =
  | "phishing"
  | "deepfakes"
  | "privacy"
  | "prompts"
  | "endpoints"
  | "team_soc";

export type UserRole = "individual" | "analyst" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  avatarInitials: string;
  createdAt: string;
}

export interface OnboardingPreferences {
  role: UserRole;
  organization: string;
  goals: ProtectionGoal[];
  modalities: ModalityId[];
  zeroRetention: boolean;
  emailDigest: boolean;
  browserAlerts: boolean;
  completedAt?: string;
}

export interface SessionState {
  status: "loading" | "authenticated" | "unauthenticated";
  user: User | null;
  onboardingComplete: boolean;
  preferences: OnboardingPreferences | null;
  accessToken: string | null;
  lastAuthenticatedAt: string | null;
}

export type IntegrationConnectionState =
  | "connected"
  | "disconnected"
  | "pending"
  | "error";

export interface IntegrationStatus {
  id: string;
  name: string;
  category: "browser" | "email" | "messaging" | "siem" | "api";
  state: IntegrationConnectionState;
  description: string;
  lastSyncedAt?: string;
  eventsProcessed?: number;
}

export interface SecurityAlert {
  id: string;
  title: string;
  summary: string;
  severity: AlertSeverity;
  source: ModalityId | "system";
  status: "open" | "investigating" | "resolved" | "dismissed";
  timestamp: string;
  confidence: number;
  recommendedAction: string;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  accent: "cyan" | "accent" | "purple" | "success" | "warning" | "danger";
  hint?: string;
}

export interface AgentStep {
  id: string;
  code: string;
  name: string;
  status: AgentStepStatus;
  durationMs?: number;
  message?: string;
  confidence?: number;
}

export interface AuthLoginInput {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthRegisterInput {
  name: string;
  email: string;
  password: string;
  organization?: string;
  acceptedTerms: boolean;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}
