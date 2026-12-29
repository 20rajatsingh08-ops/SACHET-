import type { RedactionTokenCategory } from "@/types/scanners";

export interface SecretMatch {
  category: RedactionTokenCategory;
  label: string;
  replacement: string;
  count: number;
}

export interface RedactionSummary {
  sanitized: string;
  matches: SecretMatch[];
  totalMasked: number;
  hasSecrets: boolean;
}

interface DetectionRule {
  category: RedactionTokenCategory;
  label: string;
  replacement: string;
  pattern: RegExp;
}

const DETECTION_RULES: DetectionRule[] = [
  {
    category: "api_key",
    label: "API Key / Token",
    replacement: "[API_KEY_REDACTED]",
    pattern:
      /\b(?:sk-[A-Za-z0-9_-]{12,}|cg_(?:live|test)_[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{20,})\b/g,
  },
  {
    category: "credential",
    label: "Bearer / JWT / Password",
    replacement: "[CREDENTIAL_REDACTED]",
    pattern:
      /(?:Bearer\s+[A-Za-z0-9\-._~+/]+=*|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{6,}|(?:password|passwd|pwd|secret)\s*[:=]\s*["']?[^\s"',;]{4,}["']?)/gi,
  },
  {
    category: "pii",
    label: "Email Address",
    replacement: "[EMAIL_REDACTED]",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    category: "pii",
    label: "Phone Number",
    replacement: "[PHONE_REDACTED]",
    pattern: /\b(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g,
  },
  {
    category: "pii",
    label: "Payment Card",
    replacement: "[CARD_REDACTED]",
    pattern: /\b(?:\d{4}[\s-]){3}\d{4}\b/g,
  },
];

const SENSITIVE_QUERY_KEYS = new Set([
  "token",
  "access_token",
  "auth",
  "key",
  "api_key",
  "apikey",
  "secret",
  "password",
  "pwd",
  "session",
  "session_id",
  "sig",
  "signature",
  "code",
]);

/**
 * Masks potential API keys, bearer/JWT credentials, passwords, and PII locally
 * before displaying text in previews, console logs, or mock history records.
 */
export function maskSecretsInText(input: string): RedactionSummary {
  if (!input) {
    return { sanitized: "", matches: [], totalMasked: 0, hasSecrets: false };
  }

  let sanitized = input;
  const matches: SecretMatch[] = [];

  for (const rule of DETECTION_RULES) {
    const found = sanitized.match(rule.pattern);
    if (found && found.length > 0) {
      matches.push({
        category: rule.category,
        label: rule.label,
        replacement: rule.replacement,
        count: found.length,
      });
      sanitized = sanitized.replace(rule.pattern, rule.replacement);
    }
  }

  const totalMasked = matches.reduce((sum, item) => sum + item.count, 0);
  return {
    sanitized,
    matches,
    totalMasked,
    hasSecrets: matches.some(
      (m) => m.category === "api_key" || m.category === "credential"
    ),
  };
}

/** Returns true if input text appears to contain an API key, token, or password. */
export function containsPotentialSecret(input: string): boolean {
  return maskSecretsInText(input).hasSecrets;
}

/** Redacts sensitive query parameters in URLs before display or history storage. */
export function redactUrlQueryParams(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    let mutated = false;
    parsed.searchParams.forEach((_, key) => {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        parsed.searchParams.set(key, "[REDACTED]");
        mutated = true;
      }
    });
    return mutated ? parsed.toString() : rawUrl;
  } catch {
    return maskSecretsInText(rawUrl).sanitized;
  }
}

/**
 * Secret-safe preview logger for local mock debugging.
 * Never outputs raw API keys, passwords, bearer tokens, or PII to the console.
 */
export function formatSafePreview(input: string, maxLength = 120): string {
  const { sanitized } = maskSecretsInText(input);
  if (sanitized.length <= maxLength) return sanitized;
  return `${sanitized.slice(0, maxLength)}…`;
}

const SENSITIVE_OBJECT_KEYS = new Set([
  "password",
  "passwd",
  "pwd",
  "secret",
  "apikey",
  "api_key",
  "accesstoken",
  "access_token",
  "refreshtoken",
  "refresh_token",
  "authorization",
  "cookie",
]);

/**
 * Central export sanitizer for JSON, Markdown, clipboard, and print previews.
 * Recursively masks secret-like/PII strings and redacts sensitive object keys.
 */
export function sanitizeForExport<T>(value: T): T {
  if (typeof value === "string") {
    return maskSecretsInText(value).sanitized as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForExport(item)) as T;
  }

  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_OBJECT_KEYS.has(key.toLowerCase())) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = sanitizeForExport(entry);
      }
    }
    return out as T;
  }

  return value;
}
