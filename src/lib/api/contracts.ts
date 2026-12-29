import type { AlertSeverity, IntegrationStatus, KpiMetric, SecurityAlert } from "@/types/app";
import type {
  BaseScanResult,
  ScannerConfidenceBand,
  ScannerKind,
  ScannerRiskLevel,
  TrustStatusKind,
} from "@/types/scanners";

export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "ABORTED"
  | "HTTP_ERROR"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "UNKNOWN";

export interface ApiErrorShape {
  code: ApiErrorCode;
  message: string;
  status?: number;
  retryable: boolean;
  details?: string;
}

export interface ApiEnvelope<T> {
  data: T;
  mocked: boolean;
  requestId: string;
  timestamp: string;
}

/** GET /api/v1/dashboard */
export interface DashboardApiResponse {
  securityScore: number;
  kpis: KpiMetric[];
  alerts: SecurityAlert[];
  integrations: IntegrationStatus[];
  generatedAt: string;
}

/** POST /api/v1/scans/* */
export interface ScanCreateRequest {
  scanner: ScannerKind;
  target: string;
  metadata?: Record<string, string | number | boolean>;
}

export type ScanApiResponse = BaseScanResult;

/** POST /api/v1/privacy/check */
export interface PrivacyCheckRequest {
  content: string;
  redactCategories: ("email" | "phone" | "address" | "api_key" | "credential")[];
}

export interface PrivacyCheckResponse {
  sanitizedText: string;
  entityCount: number;
  categoriesFound: string[];
  zeroRetentionConfirmed: boolean;
  unknownSections: string[];
}

/** GET /api/v1/ai-advisor/* */
export interface AiAdvisorPolicySummary {
  id: string;
  name: string;
  overallRating: "pass" | "warn" | "block";
  sourceDate: string;
}

export interface AiAdvisorComparisonResponse {
  platforms: AiAdvisorPolicySummary[];
  disclaimer: string;
}

/** GET /api/v1/incidents */
export type IncidentStatus = "open" | "triaging" | "contained" | "resolved";

export interface IncidentPlaybookStep {
  id: string;
  label: string;
  detail: string;
  status: "todo" | "done" | "blocked";
}

export interface IncidentRecord {
  id: string;
  title: string;
  summary: string;
  severity: AlertSeverity;
  status: IncidentStatus;
  source: ScannerKind | "privacy" | "system";
  detectedAt: string;
  confidencePercent: number;
  affectedAsset: string;
  playbook: IncidentPlaybookStep[];
  reportId: string;
}

export interface IncidentsListResponse {
  items: IncidentRecord[];
  total: number;
}

/** GET /api/v1/reports/{id} */
export interface ReportAgentTrace {
  id: string;
  agent: string;
  status: "complete" | "skipped" | "unknown" | "error";
  durationMs: number;
  finding: string;
}

export interface ReportSaferAlternative {
  name: string;
  officialUrl: string;
  reason: string;
  tradeoffs: string;
  limitations: string;
}

export interface ReportDetailResponse {
  id: string;
  title: string;
  scanner: ScannerKind;
  targetPreview: string;
  riskLevel: ScannerRiskLevel;
  confidencePercent: number | null;
  confidenceBand: ScannerConfidenceBand;
  trustStatus: TrustStatusKind;
  createdAt: string;
  executiveSummary: string;
  evidence: { id: string; label: string; detail: string; severity: ScannerRiskLevel }[];
  unknowns: string[];
  limitations: string[];
  recommendations: string[];
  saferAlternatives?: ReportSaferAlternative[];
  agentTrace: ReportAgentTrace[];
}

/** GET /api/v1/history */
export interface HistoryRecord {
  id: string;
  reportId: string;
  scanner: ScannerKind;
  targetPreview: string;
  riskLevel: ScannerRiskLevel;
  confidencePercent: number | null;
  trustStatus: TrustStatusKind;
  createdAt: string;
  maskedTokens: number;
}

export interface HistoryListResponse {
  items: HistoryRecord[];
  total: number;
  retentionPolicy: string;
}

/** GET /api/v1/extension/* */
export interface ExtensionConfigResponse {
  installed: boolean;
  manifestVersion: "V3";
  version: string;
  lastHeartbeat: string;
  permissions: string[];
  blockedToday: number;
  settings: {
    blockLookalikes: boolean;
    warnDownloads: boolean;
    localPreScreening: boolean;
  };
}
