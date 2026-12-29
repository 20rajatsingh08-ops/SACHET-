export type ScannerKind = "website" | "message" | "email" | "media";

export type AsyncTransport = "polling" | "sse" | "websocket";

export type AsyncJobState =
  | "idle"
  | "queued"
  | "running"
  | "complete"
  | "failed"
  | "canceled"
  | "unknown";

export type TrustStatusKind =
  | "unknown"
  | "unverified"
  | "evidence-only"
  | "verified";

export type ScannerRiskLevel =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "unknown";

export type ScannerConfidenceBand =
  | "high"
  | "moderate"
  | "low"
  | "unverified";

export type RedactionTokenCategory = "pii" | "api_key" | "credential";

export interface EvidenceMarker {
  id: string;
  label: string;
  detail: string;
  severity: ScannerRiskLevel;
}

export interface BaseScanResult {
  taskId: string;
  scanner: ScannerKind;
  transport: AsyncTransport;
  jobState: AsyncJobState;
  riskLevel: ScannerRiskLevel;
  confidencePercent: number | null;
  confidenceBand: ScannerConfidenceBand;
  trustStatus: TrustStatusKind;
  headline: string;
  summary: string;
  evidence: EvidenceMarker[];
  unknowns: string[];
  limitations: string[];
  recommendations: string[];
  createdAt: string;
}

export interface RedirectHop {
  step: number;
  url: string;
  statusCode: number;
  flagged: boolean;
  note?: string;
}

export interface WebsiteScanResult extends BaseScanResult {
  scanner: "website";
  normalizedUrl: string;
  domainAgeDays: number | null;
  tlsValid: boolean | null;
  impersonationTarget?: string;
  redirects: RedirectHop[];
}

export interface MessageScanResult extends BaseScanResult {
  scanner: "message";
  channel: "sms" | "whatsapp" | "slack" | "generic";
  sanitizedPreview: string;
  lureCategories: string[];
  extractedLinks: string[];
  urgencyScore: number;
}

export interface EmailHeaderCheck {
  name: "SPF" | "DKIM" | "DMARC" | "Reply-To Alignment";
  status: "pass" | "warn" | "fail" | "unknown";
  detail: string;
}

export interface EmailScanResult extends BaseScanResult {
  scanner: "email";
  subjectPreview: string;
  senderAddress: string;
  headerChecks: EmailHeaderCheck[];
  suspiciousAttachments: string[];
  maskedEntityCount: number;
}

export type MediaKind = "image" | "audio" | "video" | "document";

export interface MediaArtifactCheck {
  id: string;
  label: string;
  status: "normal" | "flagged" | "unknown";
  detail: string;
}

export interface MediaScanResult extends BaseScanResult {
  scanner: "media";
  mediaKind: MediaKind;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  syntheticProbability: number | null;
  artifacts: MediaArtifactCheck[];
}
