import { apiRequest } from "./client";
import type { ExtensionConfigResponse } from "./contracts";
import { validateExtensionConfigResponse } from "./validators";
import { redactUrlQueryParams } from "@/lib/redaction-guard";
import { MOCK_EXTENSION_SETTINGS } from "@/data/integrations";
import type { ScannerRiskLevel, TrustStatusKind } from "@/types/scanners";

export interface ExtensionBridgeSettings {
  blockLookalikes: boolean;
  warnDownloads: boolean;
  localPreScreening: boolean;
  autoUrlCheck: boolean;
  historySync: boolean;
}

export interface ExtensionUrlCheckResponse {
  normalizedUrl: string;
  riskLevel: ScannerRiskLevel;
  confidencePercent: number | null;
  trustStatus: TrustStatusKind;
  verdict: string;
  checkedAt: string;
}

let mockSettingsCache: ExtensionConfigResponse = {
  ...MOCK_EXTENSION_SETTINGS,
  settings: { ...MOCK_EXTENSION_SETTINGS.settings },
};

  /** POST /api/v1/integrations/chrome/link-token */
export interface ChromeLinkTokenResponse {
  token: string;
  expires_at: string;
  scope: string;
}

export async function issueChromeLinkToken(ttlHours: number = 24) {
  return apiRequest<ChromeLinkTokenResponse>("/integrations/chrome/link-token", {
    method: "POST",
    body: { ttl_hours: ttlHours },
  });
}

export async function revokeChromeLinkToken() {
  return apiRequest<{ revoked: boolean; had_active_token?: boolean }>(
    "/integrations/chrome/revoke",
    {
      method: "POST",
    }
  );
}

/** GET /api/v1/extension/settings */
export async function fetchExtensionSettings() {
  return apiRequest<ExtensionConfigResponse>("/extension/settings", {
    method: "GET",
    validator: validateExtensionConfigResponse,
    mockLatencyMs: 180,
    mockResolver: () => ({
      ...mockSettingsCache,
      settings: { ...mockSettingsCache.settings },
    }),
  });
}

/** PATCH /api/v1/extension/settings */
export async function updateExtensionSettings(
  patch: Partial<ExtensionConfigResponse["settings"]> & { installed?: boolean }
) {
  return apiRequest<ExtensionConfigResponse>("/extension/settings", {
    method: "PATCH",
    body: patch,
    validator: validateExtensionConfigResponse,
    mockLatencyMs: 180,
    mockResolver: () => {
      mockSettingsCache = {
        ...mockSettingsCache,
        installed:
          patch.installed !== undefined
            ? patch.installed
            : mockSettingsCache.installed,
        lastHeartbeat: "Just now",
        settings: {
          ...mockSettingsCache.settings,
          ...(patch.blockLookalikes !== undefined
            ? { blockLookalikes: patch.blockLookalikes }
            : {}),
          ...(patch.warnDownloads !== undefined
            ? { warnDownloads: patch.warnDownloads }
            : {}),
          ...(patch.localPreScreening !== undefined
            ? { localPreScreening: patch.localPreScreening }
            : {}),
        },
      };
      return {
        ...mockSettingsCache,
        settings: { ...mockSettingsCache.settings },
      };
    },
  });
}

/**
 * POST /api/v1/extension/check-url
 * Redacts sensitive query params before sending or displaying any URL.
 */
export async function checkExtensionUrl(rawUrl: string) {
  const safeUrl = redactUrlQueryParams(rawUrl.trim());

  return apiRequest<ExtensionUrlCheckResponse>("/extension/check-url", {
    method: "POST",
    body: { url: safeUrl, source: "manual-test" },
    mockLatencyMs: 260,
    mockResolver: () => {
      const lower = safeUrl.toLowerCase();
      if (lower.includes(".internal") || lower.includes("localhost")) {
        return {
          normalizedUrl: safeUrl,
          riskLevel: "unknown",
          confidencePercent: null,
          trustStatus: "unknown",
          verdict: "Private host unreachable — external reputation check unavailable.",
          checkedAt: new Date().toISOString(),
        };
      }
      if (lower.includes("micros0ft") || lower.includes("verify-auth") || lower.includes("bit.ly")) {
        return {
          normalizedUrl: safeUrl,
          riskLevel: "critical",
          confidencePercent: 96,
          trustStatus: "evidence-only",
          verdict: "Lookalike or shortened phishing lure — navigation warning triggered.",
          checkedAt: new Date().toISOString(),
        };
      }
      return {
        normalizedUrl: safeUrl,
        riskLevel: "low",
        confidencePercent: 89,
        trustStatus: "verified",
        verdict: "No lookalike or phishing markers flagged in preview check.",
        checkedAt: new Date().toISOString(),
      };
    },
  });
}
