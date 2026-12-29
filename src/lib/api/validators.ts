import type {
  AiAdvisorComparisonResponse,
  DashboardApiResponse,
  ExtensionConfigResponse,
  HistoryListResponse,
  IncidentsListResponse,
  PrivacyCheckResponse,
  ReportDetailResponse,
  ScanApiResponse,
} from "./contracts";

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

const RISK_LEVELS = new Set(["critical", "high", "medium", "low", "unknown"]);
const TRUST_STATUSES = new Set([
  "unknown",
  "unverified",
  "evidence-only",
  "verified",
]);

export function validateDashboardResponse(
  payload: unknown
): ValidationResult<DashboardApiResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Dashboard response must be an object." };
  }
  if (!isNumber(payload.securityScore) || !Array.isArray(payload.kpis)) {
    return { ok: false, error: "Dashboard missing securityScore or kpis array." };
  }
  if (!Array.isArray(payload.alerts) || !Array.isArray(payload.integrations)) {
    return { ok: false, error: "Dashboard missing alerts or integrations array." };
  }
  return { ok: true, data: payload as unknown as DashboardApiResponse };
}

export function validateScanResponse(
  payload: unknown
): ValidationResult<ScanApiResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Scan response must be an object." };
  }
  if (
    !isString(payload.taskId) ||
    !isString(payload.scanner) ||
    !RISK_LEVELS.has(String(payload.riskLevel)) ||
    !TRUST_STATUSES.has(String(payload.trustStatus))
  ) {
    return { ok: false, error: "Scan response failed required field validation." };
  }
  if (!isStringArray(payload.unknowns) || !isStringArray(payload.limitations)) {
    return { ok: false, error: "Scan response must include unknowns and limitations arrays." };
  }
  return { ok: true, data: payload as unknown as ScanApiResponse };
}

export function validatePrivacyCheckResponse(
  payload: unknown
): ValidationResult<PrivacyCheckResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Privacy check response must be an object." };
  }
  if (
    !isString(payload.sanitizedText) ||
    !isNumber(payload.entityCount) ||
    !isBoolean(payload.zeroRetentionConfirmed)
  ) {
    return { ok: false, error: "Privacy check response missing required fields." };
  }
  return { ok: true, data: payload as unknown as PrivacyCheckResponse };
}

export function validateAiAdvisorResponse(
  payload: unknown
): ValidationResult<AiAdvisorComparisonResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "AI Advisor response must be an object." };
  }
  if (!Array.isArray(payload.platforms) || !isString(payload.disclaimer)) {
    return { ok: false, error: "AI Advisor response missing platforms or disclaimer." };
  }
  return { ok: true, data: payload as unknown as AiAdvisorComparisonResponse };
}

export function validateIncidentsResponse(
  payload: unknown
): ValidationResult<IncidentsListResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Incidents response must be an object." };
  }
  if (!Array.isArray(payload.items) || !isNumber(payload.total)) {
    return { ok: false, error: "Incidents response missing items or total." };
  }
  return { ok: true, data: payload as unknown as IncidentsListResponse };
}

export function validateReportDetailResponse(
  payload: unknown
): ValidationResult<ReportDetailResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Report response must be an object." };
  }
  if (
    !isString(payload.id) ||
    !isString(payload.title) ||
    !RISK_LEVELS.has(String(payload.riskLevel)) ||
    !Array.isArray(payload.agentTrace)
  ) {
    return { ok: false, error: "Report response failed required schema checks." };
  }
  return { ok: true, data: payload as unknown as ReportDetailResponse };
}

export function validateHistoryResponse(
  payload: unknown
): ValidationResult<HistoryListResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "History response must be an object." };
  }
  if (!Array.isArray(payload.items) || !isNumber(payload.total)) {
    return { ok: false, error: "History response missing items or total." };
  }
  return { ok: true, data: payload as unknown as HistoryListResponse };
}

export function validateExtensionConfigResponse(
  payload: unknown
): ValidationResult<ExtensionConfigResponse> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Extension config must be an object." };
  }
  if (
    !isBoolean(payload.installed) ||
    payload.manifestVersion !== "V3" ||
    !isRecord(payload.settings)
  ) {
    return { ok: false, error: "Extension config failed Manifest V3 schema checks." };
  }
  return { ok: true, data: payload as unknown as ExtensionConfigResponse };
}
