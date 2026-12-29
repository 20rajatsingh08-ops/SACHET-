/**
 * CyberGuard AI — Minimal Manifest V3 Companion Service Worker
 * --------------------------------------------------------------------------
 * Security boundaries:
 * - No content scripts harvest passwords, OTPs, cookies, or form values.
 * - Only explicitly normalized URLs (sensitive query params masked) are checked.
 * - Explicit timeout + graceful offline/unknown fallback state.
 */

export interface ExtensionUrlCheckPayload {
  url: string;
  source: "navigation" | "manual-test";
}

export interface ExtensionUrlCheckResult {
  normalizedUrl: string;
  riskLevel: "critical" | "high" | "medium" | "low" | "unknown";
  confidencePercent: number | null;
  verdict: string;
  offlineFallback?: boolean;
}

const DEFAULT_API_BASE = "http://localhost:8000/api/v1";
const REQUEST_TIMEOUT_MS = 5_000;
const SENSITIVE_PARAMS = new Set([
  "token",
  "access_token",
  "auth",
  "key",
  "api_key",
  "secret",
  "password",
  "session",
  "sig",
  "code",
]);

function redactQueryParams(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.forEach((_, key) => {
      if (SENSITIVE_PARAMS.has(key.toLowerCase())) {
        parsed.searchParams.set(key, "[REDACTED]");
      }
    });
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export async function checkUrlWithBackend(
  rawUrl: string,
  apiBase: string = DEFAULT_API_BASE,
  source: ExtensionUrlCheckPayload["source"] = "navigation"
): Promise<ExtensionUrlCheckResult> {
  const safeUrl = redactQueryParams(rawUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${apiBase.replace(/\/$/, "")}/extension/check-url`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: safeUrl, source }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as ExtensionUrlCheckResult;
    return {
      normalizedUrl: data.normalizedUrl ?? safeUrl,
      riskLevel: data.riskLevel ?? "unknown",
      confidencePercent: data.confidencePercent ?? null,
      verdict: data.verdict ?? "Check completed.",
    };
  } catch {
    return {
      normalizedUrl: safeUrl,
      riskLevel: "unknown",
      confidencePercent: null,
      verdict:
        "CyberGuard API unreachable or timed out. Status marked Unknown (offline fallback).",
      offlineFallback: true,
    };
  } finally {
    clearTimeout(timeout);
  }
}
