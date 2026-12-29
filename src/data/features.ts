export type RedactionRuleId = "pii" | "secrets" | "financial";

export interface RedactionRule {
  id: RedactionRuleId;
  label: string;
  description: string;
  tone: "cyan" | "purple" | "danger";
  defaultEnabled: boolean;
}

export const PRIVACY_CHECKLIST: string[] = [
  "Automatic PII masking before any AI model or external API sees text",
  "API key, bearer token, and private credential leak prevention",
  "Payment card, SSN, and bank routing redaction with policy audit trails",
  "Strict zero-retention processing — inputs never train shared models",
];

export const REDACTION_RULES: RedactionRule[] = [
  {
    id: "pii",
    label: "Mask Personal Identifiers",
    description: "Emails, phone numbers, full names",
    tone: "cyan",
    defaultEnabled: true,
  },
  {
    id: "secrets",
    label: "Block API Keys & Tokens",
    description: "Cloud keys, OAuth & bearer secrets",
    tone: "purple",
    defaultEnabled: true,
  },
  {
    id: "financial",
    label: "Redact Financial Data",
    description: "Card PANs, CVV, account numbers",
    tone: "danger",
    defaultEnabled: true,
  },
];

export const CHROME_PROTECTION_FEATURES = [
  {
    id: "mv3",
    title: "Built on Manifest V3",
    description:
      "Minimal background memory footprint with strict declarative permission boundaries.",
  },
  {
    id: "lookalike",
    title: "Real-Time Lookalike Blocking",
    description:
      "Catches homograph domains, typosquats, and cloned sign-in portals before credentials are entered.",
  },
  {
    id: "on-device",
    title: "On-Device Pre-Screening",
    description:
      "Heuristic checks execute locally inside the browser before escalating high-risk URLs.",
  },
  {
    id: "downloads",
    title: "Risky Download Interception",
    description:
      "Warns against double-extension archives, disguised installers, and unverified executables.",
  },
] as const;

export const BROWSER_POPUP_SAMPLE = {
  fakeUrl: "https://micros0ft-verify-auth.example/login",
  alertTitle: "Phishing & Lookalike Domain Blocked",
  alertDescription:
    "This page mimics a trusted sign-in portal using a deceptive character swap ('0' instead of 'o') registered 2 days ago.",
  riskScore: 96,
  signals: [
    "Homograph match: micros0ft vs microsoft",
    "Domain age: < 48 hours",
    "Hidden credential POST target",
  ],
} as const;

export type AnalyticsRangeKey = "7d" | "30d" | "90d";

export interface AnalyticsDatum {
  label: string;
  blocked: number;
  deepfakes: number;
  riskTrend: number; // 0-100 index for trendline overlay
}

export interface AnalyticsRangeDataset {
  key: AnalyticsRangeKey;
  label: string;
  totalBlocked: string;
  blockedDelta: string;
  criticalPrevented: string;
  meanResponse: string;
  trustAvg: string;
  points: AnalyticsDatum[];
}

export const ANALYTICS_DATASETS: Record<AnalyticsRangeKey, AnalyticsRangeDataset> = {
  "7d": {
    key: "7d",
    label: "7D",
    totalBlocked: "48,920",
    blockedDelta: "+14.2%",
    criticalPrevented: "184",
    meanResponse: "132 ms",
    trustAvg: "94.6",
    points: [
      { label: "Mon", blocked: 52, deepfakes: 18, riskTrend: 38 },
      { label: "Tue", blocked: 64, deepfakes: 22, riskTrend: 44 },
      { label: "Wed", blocked: 58, deepfakes: 25, riskTrend: 41 },
      { label: "Thu", blocked: 79, deepfakes: 31, riskTrend: 62 },
      { label: "Fri", blocked: 71, deepfakes: 27, riskTrend: 54 },
      { label: "Sat", blocked: 46, deepfakes: 14, riskTrend: 32 },
      { label: "Sun", blocked: 54, deepfakes: 19, riskTrend: 36 },
    ],
  },
  "30d": {
    key: "30d",
    label: "30D",
    totalBlocked: "214,680",
    blockedDelta: "+22.8%",
    criticalPrevented: "742",
    meanResponse: "140 ms",
    trustAvg: "93.9",
    points: [
      { label: "W1", blocked: 48, deepfakes: 19, riskTrend: 40 },
      { label: "W2", blocked: 62, deepfakes: 26, riskTrend: 52 },
      { label: "W3", blocked: 74, deepfakes: 30, riskTrend: 61 },
      { label: "W4", blocked: 86, deepfakes: 37, riskTrend: 70 },
      { label: "W5", blocked: 69, deepfakes: 29, riskTrend: 53 },
      { label: "W6", blocked: 78, deepfakes: 33, riskTrend: 64 },
      { label: "W7", blocked: 65, deepfakes: 24, riskTrend: 48 },
    ],
  },
  "90d": {
    key: "90d",
    label: "90D",
    totalBlocked: "682,410",
    blockedDelta: "+31.5%",
    criticalPrevented: "2,190",
    meanResponse: "148 ms",
    trustAvg: "92.8",
    points: [
      { label: "Oct W1", blocked: 42, deepfakes: 16, riskTrend: 35 },
      { label: "Oct W3", blocked: 55, deepfakes: 21, riskTrend: 46 },
      { label: "Nov W1", blocked: 68, deepfakes: 28, riskTrend: 57 },
      { label: "Nov W3", blocked: 73, deepfakes: 32, riskTrend: 63 },
      { label: "Dec W1", blocked: 88, deepfakes: 39, riskTrend: 74 },
      { label: "Dec W2", blocked: 82, deepfakes: 34, riskTrend: 66 },
      { label: "Dec W4", blocked: 91, deepfakes: 41, riskTrend: 78 },
    ],
  },
};
