export type AiTaskKind = "code" | "docs" | "support" | "research";
export type DataSensitivity = "low" | "moderate" | "high";
export type PolicyRating = "pass" | "warn" | "block";

export interface PlatformPolicyProfile {
  id: string;
  name: string;
  provider: string;
  tierSummary: string;
  overallRating: PolicyRating;
  dataRetention: { label: string; rating: PolicyRating; detail: string };
  trainingOptOut: { label: string; rating: PolicyRating; detail: string };
  deletionPolicy: { label: string; rating: PolicyRating; detail: string };
  fileHandling: { label: string; rating: PolicyRating; detail: string };
  consumerVsEnterprise: string;
  supportedTasks: AiTaskKind[];
  maxSensitivity: DataSensitivity;
  sourceDate: string;
  limitations: string;
}

export const AI_TASK_FILTERS: { id: "all" | AiTaskKind; label: string }[] = [
  { id: "all", label: "All Tasks" },
  { id: "code", label: "Code Review" },
  { id: "docs", label: "Docs & Writing" },
  { id: "support", label: "Support Triage" },
  { id: "research", label: "Research" },
];

export const SENSITIVITY_FILTERS: { id: "all" | DataSensitivity; label: string }[] = [
  { id: "all", label: "Any Sensitivity" },
  { id: "low", label: "Low (Public)" },
  { id: "moderate", label: "Moderate (Internal)" },
  { id: "high", label: "High (Regulated / Redacted)" },
];

export const AI_PLATFORM_POLICIES: PlatformPolicyProfile[] = [
  {
    id: "enterprise-api-zdr",
    name: "Enterprise Zero-Retention API",
    provider: "Major Cloud LLM Vendors",
    tierSummary: "Business / Enterprise / ZDR Add-on",
    overallRating: "pass",
    dataRetention: {
      label: "Zero / Minimal",
      rating: "pass",
      detail: "Prompts excluded from persistent logs when ZDR is contractually enabled.",
    },
    trainingOptOut: {
      label: "Excluded by Default",
      rating: "pass",
      detail: "Commercial API agreements exclude inputs/outputs from model training.",
    },
    deletionPolicy: {
      label: "Admin Configurable",
      rating: "pass",
      detail: "Short abuse-monitoring windows unless exempted under ZDR.",
    },
    fileHandling: {
      label: "Scoped Storage",
      rating: "warn",
      detail: "Uploaded attachments may persist until explicitly deleted via File API.",
    },
    consumerVsEnterprise:
      "Consumer web tiers retain history for convenience and require manual opt-out; Enterprise/API tiers enforce contractual non-training and RBAC.",
    supportedTasks: ["code", "docs", "support", "research"],
    maxSensitivity: "high",
    sourceDate: "Sample Policy Snapshot · Q4 2026",
    limitations:
      "Always verify active workspace contract terms; abuse-monitoring exceptions may still apply.",
  },
  {
    id: "consumer-chat-optout",
    name: "Consumer AI Chat (Opt-Out On)",
    provider: "Public Web Assistants",
    tierSummary: "Free / Personal Plus Tier",
    overallRating: "warn",
    dataRetention: {
      label: "Account History",
      rating: "warn",
      detail: "Chats remain stored in user account until deleted; backup TTL applies.",
    },
    trainingOptOut: {
      label: "Manual Toggle",
      rating: "warn",
      detail: "Must explicitly disable training in Privacy Settings or use temporary chats.",
    },
    deletionPolicy: {
      label: "30-Day Window",
      rating: "warn",
      detail: "Deleted conversations typically purge from backend systems within 30 days.",
    },
    fileHandling: {
      label: "Temporary Cache",
      rating: "warn",
      detail: "Uploaded PDFs and screenshots remain tied to chat thread context.",
    },
    consumerVsEnterprise:
      "Lacks centralized SSO, DLP audit logs, and enterprise zero-retention SLAs compared to team/API tiers.",
    supportedTasks: ["docs", "research", "code"],
    maxSensitivity: "moderate",
    sourceDate: "Sample Policy Snapshot · Q4 2026",
    limitations:
      "Never paste production API keys, customer PII, or regulated records into consumer tiers.",
  },
  {
    id: "self-hosted-local",
    name: "Self-Hosted Open-Weight Model",
    provider: "Internal VPC / On-Prem",
    tierSummary: "Private Infrastructure",
    overallRating: "pass",
    dataRetention: {
      label: "Customer Owned",
      rating: "pass",
      detail: "Inference stays strictly inside your network boundary and log policy.",
    },
    trainingOptOut: {
      label: "No External Share",
      rating: "pass",
      detail: "Zero telemetry leaves infrastructure unless you enable external calls.",
    },
    deletionPolicy: {
      label: "Immediate Control",
      rating: "pass",
      detail: "Teams manage ephemeral buffers, disk encryption, and purge schedules.",
    },
    fileHandling: {
      label: "Local Temp Only",
      rating: "pass",
      detail: "Files remain on-prem; requires internal access controls and malware scans.",
    },
    consumerVsEnterprise:
      "Replaces vendor policy risk with operational responsibility for patching, GPU isolation, and internal audit logging.",
    supportedTasks: ["code", "docs", "support", "research"],
    maxSensitivity: "high",
    sourceDate: "Reference Architecture · Q4 2026",
    limitations:
      "Self-hosting is not automatically secure — unpatched inference servers or exposed ports still leak data.",
  },
  {
    id: "free-unverified-tool",
    name: "Free Unverified AI Wrapper",
    provider: "Third-Party Web Extensions",
    tierSummary: "Anonymous / Free Tier",
    overallRating: "block",
    dataRetention: {
      label: "Unclear / Indefinite",
      rating: "block",
      detail: "Often lacks enforceable retention schedules or deletion guarantees.",
    },
    trainingOptOut: {
      label: "No Opt-Out",
      rating: "block",
      detail: "Submitted prompts may be forwarded to multiple sub-processors.",
    },
    deletionPolicy: {
      label: "Unverified",
      rating: "block",
      detail: "Manual deletion requests frequently lack verifiable SLA compliance.",
    },
    fileHandling: {
      label: "High Exposure",
      rating: "block",
      detail: "Uploaded documents may be indexed or cached on shared third-party buckets.",
    },
    consumerVsEnterprise:
      "Usually omits SOC 2, DPA agreements, and enterprise tenant isolation altogether.",
    supportedTasks: ["research"],
    maxSensitivity: "low",
    sourceDate: "Risk Classification · Q4 2026",
    limitations:
      "Restrict usage strictly to non-sensitive public text; redact everything before submission.",
  },
];
