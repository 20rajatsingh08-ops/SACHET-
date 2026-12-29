import { apiRequest } from "./client";

export type Part1Platform = "telegram" | "youtube";
export type EmailProvider = "gmail" | "outlook";
export type ConnectorPlatform =
  | "telegram"
  | "youtube"
  | "gmail"
  | "outlook"
  | "whatsapp"
  | "sms"
  | "instagram"
  | "facebook";

export interface ConnectorStatusItem {
  platform: ConnectorPlatform;
  configured: boolean;
  enabled: boolean;
  consent_required: boolean;
  privacy_scope: string;
  setup_docs_key: string;
  bot_username?: string;
}

export interface YouTubeAnalyzeRequest {
  url: string;
  include_description_scan?: boolean;
  manual_description?: string;
}

export interface YouTubeAnalyzeResponse {
  video_id: string;
  metadata_source: "youtube_data_api" | "manual_input" | "url_only";
  risk_level: "critical" | "high" | "medium" | "low" | "unknown";
  confidence_percent: number | null;
  confidence_band: "high" | "moderate" | "low" | "unverified";
  external_urls: string[];
  scam_indicators: string[];
  unknowns: string[];
  limitations: string[];
  scan_id: string;
}

export interface DisconnectConnectorResponse {
  platform: string;
  disconnected: boolean;
  consent_revoked: boolean;
}

export interface EmailOAuthStartResponse {
  configured: boolean;
  provider: EmailProvider;
  authorization_url: string | null;
  state: string | null;
  scope?: string;
  detail?: string;
}

export interface ParseEmlRequest {
  raw_eml: string;
  platform: EmailProvider;
}

export interface AuthEvidenceSignals {
  spf: string;
  dkim: string;
  dmarc: string;
  treated_as_evidence_only: boolean;
  note: string;
}

export interface ParseEmlResponse {
  scan_id: string;
  workflow_used: string;
  risk_level: "critical" | "high" | "medium" | "low" | "unknown";
  confidence_percent: number | null;
  confidence_band: "high" | "moderate" | "low" | "unverified";
  from_address: string | null;
  reply_to_domain: string | null;
  impersonation_hints: string[];
  extracted_urls: string[];
  auth_evidence: AuthEvidenceSignals;
  unknowns: string[];
  limitations: string[];
}

export interface IntegrationConsentRecord {
  provider_key: string;
  category: string;
  display_name: string;
  scopes: Record<string, boolean>;
  status: string;
  expires_at?: string | null;
  updated_at?: string;
}

export interface UpdatePermissionsResponse {
  platform: string;
  integration: IntegrationConsentRecord;
}

export type SmsSourceMode = "share_sheet" | "explicit_permission" | "manual_paste";

export interface SmsIntakeRequest {
  sender_handle?: string;
  message_text: string;
  received_at?: string;
  source_mode: SmsSourceMode;
  consent_verified: boolean;
}

export interface SharedIndicatorItem {
  type: "domain" | "sender" | "phone" | "file_hash" | "scan_id";
  value_hash: string;
  masked_preview: string;
  occurrence_count: number;
  first_seen: string;
  last_seen: string;
  platforms: string[];
}

export interface CorrelationHitsSummary {
  matched_platforms: string[];
  shared_indicators: SharedIndicatorItem[];
  relationship_confidence: number | null;
  relationship_label: "possible_relationship";
  supporting_evidence: string[];
}

export interface SmsIntakeResponse {
  scan_id: string;
  workflow_used: string;
  risk_level: "critical" | "high" | "medium" | "low" | "unknown";
  confidence_percent: number | null;
  confidence_band: "high" | "moderate" | "low" | "unverified";
  unknowns: string[];
  limitations: string[];
  indicators: {
    delivery_scam_cues: string[];
    banking_kyc_cues: string[];
    extracted_urls: string[];
    callback_number_count: number;
    sender_anomalies: string[];
    redacted_text: string;
    evidence_only_note: string;
  };
  correlation_hits: CorrelationHitsSummary;
}

export type SocialSharePlatform = "instagram" | "facebook" | "other_social";

export interface SocialShareRequest {
  platform: SocialSharePlatform;
  shared_url?: string;
  profile_url?: string;
  caption?: string;
  sender_handle?: string;
  media_refs?: string[];
  consent_verified: boolean;
}

export interface SocialShareResponse {
  scan_id: string;
  platform: SocialSharePlatform;
  workflow_used: string;
  risk_level: "critical" | "high" | "medium" | "low" | "unknown";
  confidence_percent: number | null;
  confidence_band: "high" | "moderate" | "low" | "unverified";
  extracted_urls: string[];
  media_refs: string[];
  unknowns: string[];
  limitations: string[];
  share_to_check_only: boolean;
  scraping_performed: boolean;
  correlation_hits: CorrelationHitsSummary;
}

export interface CorrelationsResponse {
  status: "complete" | "unknown" | string;
  relationship_label: "possible_relationship";
  matched_platforms: string[];
  shared_indicators: SharedIndicatorItem[];
  relationship_confidence: number | null;
  confidence_band: "high" | "moderate" | "low" | "unverified";
  supporting_evidence: string[];
  unknowns: string[];
  limitations: string[];
  summary: string;
}

const MOCK_CONNECTOR_STATUS: ConnectorStatusItem[] = [
  {
    platform: "telegram",
    configured: false,
    enabled: true,
    consent_required: true,
    privacy_scope: "user_submitted_and_explicit_commands_only",
    setup_docs_key: "connectors.telegram",
    bot_username: "",
  },
  {
    platform: "youtube",
    configured: false,
    enabled: true,
    consent_required: true,
    privacy_scope: "submitted_video_urls_and_public_snippets_only",
    setup_docs_key: "connectors.youtube",
  },
  {
    platform: "gmail",
    configured: false,
    enabled: true,
    consent_required: true,
    privacy_scope: "email.read_metadata,email.read_headers",
    setup_docs_key: "connectors.gmail",
  },
  {
    platform: "outlook",
    configured: false,
    enabled: true,
    consent_required: true,
    privacy_scope: "email.read_metadata,email.read_headers",
    setup_docs_key: "connectors.outlook",
  },
  {
    platform: "whatsapp",
    configured: false,
    enabled: true,
    consent_required: true,
    privacy_scope: "whatsapp.forward_intake",
    setup_docs_key: "connectors.whatsapp",
  },
  {
    platform: "sms",
    configured: true,
    enabled: true,
    consent_required: true,
    privacy_scope: "sms.explicit_share_sheet_and_paste_only",
    setup_docs_key: "connectors.sms",
  },
  {
    platform: "instagram",
    configured: true,
    enabled: true,
    consent_required: true,
    privacy_scope: "social.share_to_check_only",
    setup_docs_key: "connectors.social_share",
  },
  {
    platform: "facebook",
    configured: true,
    enabled: true,
    consent_required: true,
    privacy_scope: "social.share_to_check_only",
    setup_docs_key: "connectors.social_share",
  },
];

function extractMockVideoId(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    const v = parsed.searchParams.get("v");
    if (v) return v;
    const parts = parsed.pathname.split("/").filter(Boolean);
    return parts[parts.length - 1] ?? "preview";
  } catch {
    return "preview";
  }
}

export async function getConnectorsStatus() {
  return apiRequest<ConnectorStatusItem[]>("/integrations/connectors/status", {
    method: "GET",
    mockLatencyMs: 140,
    mockResolver: () => MOCK_CONNECTOR_STATUS,
  });
}

export async function analyzeYouTubeUrl(payload: YouTubeAnalyzeRequest) {
  return apiRequest<YouTubeAnalyzeResponse>("/integrations/youtube/analyze", {
    method: "POST",
    body: payload,
    mockLatencyMs: 220,
    mockResolver: () => {
      const desc = (payload.manual_description ?? "").trim();
      const lower = `${payload.url} ${desc}`.toLowerCase();
      const urlMatches = desc.match(/https?:\/\/[^\s]+/gi) ?? [];
      const indicators: string[] = [];
      if (lower.includes("giveaway") || lower.includes("airdrop")) {
        indicators.push("fake_giveaway");
      }
      if (lower.includes("claim reward") || lower.includes("free btc")) {
        indicators.push("claim_reward_lure");
      }
      if (lower.includes("bit.ly") || lower.includes("tinyurl.com")) {
        indicators.push("shortener_redirect_cue");
      }
      const hasRisk = indicators.length > 0;
      return {
        video_id: extractMockVideoId(payload.url),
        metadata_source: desc ? "manual_input" : "url_only",
        risk_level: hasRisk ? "high" : "unknown",
        confidence_percent: hasRisk ? 82 : 45,
        confidence_band: hasRisk ? "high" : "low",
        external_urls: urlMatches,
        scam_indicators: indicators,
        unknowns: [
          "Live YouTube Data API v3 is not configured in mock mode; only submitted URL and manual description were analyzed.",
        ],
        limitations: [
          "Absence of threat-feed matches never proves a video or channel is safe.",
        ],
        scan_id: `yt_mock_${Date.now().toString(36)}`,
      };
    },
  });
}

export async function disconnectConnector(platform: ConnectorPlatform) {
  return apiRequest<DisconnectConnectorResponse>(
    `/integrations/${encodeURIComponent(platform)}/disconnect`,
    {
      method: "POST",
      mockLatencyMs: 140,
      mockResolver: () => ({
        platform,
        disconnected: true,
        consent_revoked: true,
      }),
    }
  );
}

export async function startEmailOAuth(provider: EmailProvider) {
  return apiRequest<EmailOAuthStartResponse>(
    `/integrations/email/${encodeURIComponent(provider)}/oauth/start`,
    {
      method: "GET",
      mockLatencyMs: 140,
      mockResolver: () => ({
        configured: false,
        provider,
        authorization_url: null,
        state: null,
        detail:
          "OAuth client ID is not configured in preview/mock mode; use the .eml header scanner below.",
      }),
    }
  );
}

export async function parseRawEml(payload: ParseEmlRequest) {
  return apiRequest<ParseEmlResponse>("/integrations/email/parse-eml", {
    method: "POST",
    body: payload,
    mockLatencyMs: 220,
    mockResolver: () => {
      const text = payload.raw_eml;
      const fromMatch = text.match(/^From:\s*(.+)$/im);
      const replyToMatch = text.match(/^Reply-To:\s*(.+)$/im);
      const authMatch = text.match(/^Authentication-Results:\s*(.+)$/im);
      const urls = text.match(/https?:\/\/[^\s<>"]+/gi) ?? [];
      const fromAddress = fromMatch ? fromMatch[1].trim() : null;
      const replyToRaw = replyToMatch ? replyToMatch[1].trim() : null;
      const replyToDomain = replyToRaw?.includes("@")
        ? replyToRaw.split("@").pop()?.replace(/[>\s]/g, "") ?? null
        : null;
      const fromDomain = fromAddress?.includes("@")
        ? fromAddress.split("@").pop()?.replace(/[>\s]/g, "") ?? null
        : null;
      const hints: string[] = [];
      if (fromDomain && replyToDomain && fromDomain !== replyToDomain) {
        hints.push(`Reply-To domain (${replyToDomain}) differs from From domain (${fromDomain}).`);
      }
      const authLine = (authMatch?.[1] ?? "").toLowerCase();
      const spf = authLine.includes("spf=pass") ? "pass" : authLine.includes("spf=fail") ? "fail" : "unknown";
      const dkim = authLine.includes("dkim=pass") ? "pass" : authLine.includes("dkim=fail") ? "fail" : "unknown";
      const dmarc = authLine.includes("dmarc=pass") ? "pass" : authLine.includes("dmarc=fail") ? "fail" : "unknown";

      return {
        scan_id: `eml_mock_${Date.now().toString(36)}`,
        workflow_used: "comms_scan",
        risk_level: hints.length > 0 ? "high" : "unknown",
        confidence_percent: hints.length > 0 ? 78 : 48,
        confidence_band: hints.length > 0 ? "moderate" : "low",
        from_address: fromAddress,
        reply_to_domain: replyToDomain,
        impersonation_hints: hints,
        extracted_urls: urls.slice(0, 10),
        auth_evidence: {
          spf,
          dkim,
          dmarc,
          treated_as_evidence_only: true,
          note: "SPF/DKIM/DMARC results are supporting evidence only and never prove an email is safe.",
        },
        unknowns: [
          "Offline mock preview used; live threat-intelligence enrichment was not queried.",
        ],
        limitations: [
          "Passed email authentication does not prevent compromised or lookalike-domain phishing.",
        ],
      };
    },
  });
}

export async function updateConnectorPermissions(
  platform: ConnectorPlatform,
  scopes: Record<string, boolean>
) {
  return apiRequest<UpdatePermissionsResponse>(
    `/integrations/${encodeURIComponent(platform)}/permissions`,
    {
      method: "PATCH",
      body: { scopes },
      mockLatencyMs: 120,
      mockResolver: () => ({
        platform,
        integration: {
          provider_key: platform,
          category:
            platform === "gmail" || platform === "outlook" ? "email" : "messaging",
          display_name: platform,
          scopes,
          status: "connected",
          expires_at: null,
        },
      }),
    }
  );
}

export async function submitSmsIntake(payload: SmsIntakeRequest) {
  return apiRequest<SmsIntakeResponse>("/integrations/sms/intake", {
    method: "POST",
    body: payload,
    mockLatencyMs: 200,
    mockResolver: () => {
      const lower = payload.message_text.toLowerCase();
      const urls = payload.message_text.match(/https?:\/\/[^\s<>"]+/gi) ?? [];
      const deliveryCues: string[] = [];
      const bankingCues: string[] = [];
      if (/(parcel|delivery|courier|usps|fedex|customs|reschedule)/i.test(lower)) {
        deliveryCues.push("parcel_delivery_lure");
      }
      if (/(bit\.ly|tinyurl\.com|t\.co)/i.test(lower)) {
        deliveryCues.push("url_shortener_in_sms");
      }
      if (/(kyc|account\s*(blocked|suspended)|bank|upi|pan\s*card)/i.test(lower)) {
        bankingCues.push("banking_kyc_urgency");
      }
      const hasRisk = deliveryCues.length > 0 || bankingCues.length > 0;
      const redacted = payload.message_text
        .replace(/\b\d{4,8}\b/g, "[REDACTED_OTP]")
        .replace(/\+?\d[\d\s\-()]{7,16}\d/g, "[REDACTED_PHONE]");
      return {
        scan_id: `sms_mock_${Date.now().toString(36)}`,
        workflow_used: "comms_scan",
        risk_level: hasRisk ? "high" : "unknown",
        confidence_percent: hasRisk ? 80 : 45,
        confidence_band: hasRisk ? "high" : "low",
        unknowns: [
          "Missing threat-intel match never proves an SMS is safe.",
        ],
        limitations: [
          "Offline mock preview used; live threat-intelligence feeds were not queried.",
        ],
        indicators: {
          delivery_scam_cues: deliveryCues,
          banking_kyc_cues: bankingCues,
          extracted_urls: urls,
          callback_number_count: 0,
          sender_anomalies: [],
          redacted_text: redacted,
          evidence_only_note:
            "SMS indicators and sender-ID anomalies are supporting evidence only, never confirmed campaign attribution.",
        },
        correlation_hits: {
          matched_platforms: [],
          shared_indicators: [],
          relationship_confidence: null,
          relationship_label: "possible_relationship",
          supporting_evidence: [],
        },
      };
    },
  });
}

export async function submitSocialShare(payload: SocialShareRequest) {
  return apiRequest<SocialShareResponse>("/integrations/social/share", {
    method: "POST",
    body: payload,
    mockLatencyMs: 200,
    mockResolver: () => {
      const urls: string[] = [];
      if (payload.shared_url?.trim()) urls.push(payload.shared_url.trim());
      if (payload.profile_url?.trim()) urls.push(payload.profile_url.trim());
      const hasMedia = (payload.media_refs?.length ?? 0) > 0;
      const workflow = hasMedia && !payload.caption?.trim() ? "media_scan" : payload.caption?.trim() ? "comms_scan" : "website_scan";
      return {
        scan_id: `soc_mock_${Date.now().toString(36)}`,
        platform: payload.platform,
        workflow_used: workflow,
        risk_level: "unknown",
        confidence_percent: 48,
        confidence_band: "low",
        extracted_urls: urls,
        media_refs: payload.media_refs ?? [],
        unknowns: [
          "Offline mock preview used; no private DMs or scraping performed.",
        ],
        limitations: [
          "Missing threat-intel match never proves a social post or profile is safe.",
        ],
        share_to_check_only: true,
        scraping_performed: false,
        correlation_hits: {
          matched_platforms: [],
          shared_indicators: [],
          relationship_confidence: null,
          relationship_label: "possible_relationship",
          supporting_evidence: [],
        },
      };
    },
  });
}

export async function fetchCrossChannelCorrelations() {
  return apiRequest<CorrelationsResponse>("/integrations/correlations", {
    method: "GET",
    mockLatencyMs: 140,
    mockResolver: () => ({
      status: "unknown",
      relationship_label: "possible_relationship",
      matched_platforms: [],
      shared_indicators: [],
      relationship_confidence: null,
      confidence_band: "unverified",
      supporting_evidence: [],
      unknowns: [
        "No cross-channel indicator overlap detected yet across your user-scoped scans.",
      ],
      limitations: [
        "Shared indicators represent a possible relationship only — never automatic proof of a coordinated campaign.",
      ],
      summary: "Single-channel activity only; no cross-channel relationship established.",
    }),
  });
}
