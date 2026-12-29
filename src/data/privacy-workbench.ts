export type PrivacyEntityKey =
  | "email"
  | "phone"
  | "address"
  | "api_key"
  | "credential";

export interface PrivacyEntityMeta {
  id: PrivacyEntityKey;
  label: string;
  placeholder: string;
  tokenClass: "redaction-token-pii" | "redaction-token-apikey" | "redaction-token-credential";
  categoryLabel: "PII" | "API Key" | "Credential";
}

export const PRIVACY_ENTITIES: PrivacyEntityMeta[] = [
  {
    id: "email",
    label: "Email",
    placeholder: "[EMAIL_REDACTED]",
    tokenClass: "redaction-token-pii",
    categoryLabel: "PII",
  },
  {
    id: "phone",
    label: "Phone",
    placeholder: "[PHONE_REDACTED]",
    tokenClass: "redaction-token-pii",
    categoryLabel: "PII",
  },
  {
    id: "address",
    label: "Address",
    placeholder: "[ADDRESS_REDACTED]",
    tokenClass: "redaction-token-pii",
    categoryLabel: "PII",
  },
  {
    id: "api_key",
    label: "API Key",
    placeholder: "[API_KEY_REDACTED]",
    tokenClass: "redaction-token-apikey",
    categoryLabel: "API Key",
  },
  {
    id: "credential",
    label: "Credential",
    placeholder: "[CREDENTIAL_REDACTED]",
    tokenClass: "redaction-token-credential",
    categoryLabel: "Credential",
  },
];

export const ENTITY_META_MAP: Record<PrivacyEntityKey, PrivacyEntityMeta> =
  PRIVACY_ENTITIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PrivacyEntityKey, PrivacyEntityMeta>
  );

export const PRIVACY_SAMPLES = [
  {
    id: "cloud-debug",
    label: "Cloud Config Debug",
    text: "Help debug why deployments fail using key sk-demo9876543210abcdef and Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demoPayload.sig123. Contact alex.morgan@acme.example or +1-555-234-8910. Office: 742 Evergreen Terrace, Austin.",
  },
  {
    id: "support-ticket",
    label: "Customer Ticket",
    text: "Customer Maya Patel (maya.patel@shop.example, (415) 555-0148) reported login errors after resetting password=DemoTempPass!99 from 120 Market Street, San Francisco.",
  },
  {
    id: "partner-handoff",
    label: "Vendor Handoff",
    text: "Share the staging token cg_live_demo_44aB9x2K with ops@vendor.example. Billing address is 480 Pine Avenue, Seattle. Backup line: 206-555-0192.",
  },
];

export interface RedactionSegment {
  type: "text" | "entity";
  text: string;
  entity?: PrivacyEntityKey;
  masked: boolean;
}

const ENTITY_RULES: { entity: PrivacyEntityKey; regex: RegExp }[] = [
  {
    entity: "api_key",
    regex:
      /\b(?:sk-[A-Za-z0-9_-]{10,}|cg_(?:live|test)_[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{16,})\b/g,
  },
  {
    entity: "credential",
    regex:
      /(?:Bearer\s+[A-Za-z0-9\-._~+/]+=*|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{4,}|(?:password|passwd|pwd|secret)\s*[:=]\s*["']?[^\s"',;]{4,}["']?)/gi,
  },
  {
    entity: "email",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    entity: "phone",
    regex: /\b(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g,
  },
  {
    entity: "address",
    regex:
      /\b\d{2,5}\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Terrace|Lane|Ln|Drive|Dr)(?:,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)?/g,
  },
];

interface MatchSpan {
  start: number;
  end: number;
  entity: PrivacyEntityKey;
  raw: string;
}

/**
 * Splits raw input into plain text & matched entity spans.
 * Sensitive API keys & credentials are always replaced in exportable output.
 */
export function analyzePrivacyEntities(
  input: string,
  enabled: Record<PrivacyEntityKey, boolean>
): {
  segments: RedactionSegment[];
  counts: Record<PrivacyEntityKey, number>;
  safeExportText: string;
  exposedCount: number;
  riskSummary: string;
} {
  const counts: Record<PrivacyEntityKey, number> = {
    email: 0,
    phone: 0,
    address: 0,
    api_key: 0,
    credential: 0,
  };

  if (!input) {
    return {
      segments: [],
      counts,
      safeExportText: "",
      exposedCount: 0,
      riskSummary: "Paste a prompt or load a sample to assess data-sharing risk.",
    };
  }

  const spans: MatchSpan[] = [];
  for (const rule of ENTITY_RULES) {
    const clone = new RegExp(rule.regex.source, rule.regex.flags);
    let match: RegExpExecArray | null;
    while ((match = clone.exec(input)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = spans.some((s) => start < s.end && end > s.start);
      if (!overlaps) {
        spans.push({ start, end, entity: rule.entity, raw: match[0] });
        counts[rule.entity] += 1;
      }
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: RedactionSegment[] = [];
  let cursor = 0;
  let exposedCount = 0;
  let safeExportText = "";

  for (const span of spans) {
    if (span.start > cursor) {
      const chunk = input.slice(cursor, span.start);
      segments.push({ type: "text", text: chunk, masked: false });
      safeExportText += chunk;
    }

    const isMasked = enabled[span.entity];
    const meta = ENTITY_META_MAP[span.entity];

    // Never allow unmasked API keys or credentials inside exportable previews
    const alwaysProtectSecret =
      span.entity === "api_key" || span.entity === "credential";

    if (!isMasked) exposedCount += 1;

    segments.push({
      type: "entity",
      text: isMasked || alwaysProtectSecret ? meta.placeholder : span.raw,
      entity: span.entity,
      masked: isMasked,
    });

    safeExportText +=
      isMasked || alwaysProtectSecret ? meta.placeholder : span.raw;

    cursor = span.end;
  }

  if (cursor < input.length) {
    const tail = input.slice(cursor);
    segments.push({ type: "text", text: tail, masked: false });
    safeExportText += tail;
  }

  const totalDetected = Object.values(counts).reduce((a, b) => a + b, 0);
  const riskSummary =
    totalDetected === 0
      ? "No common PII, API key, or credential patterns detected in text."
      : exposedCount === 0
        ? `All ${totalDetected} detected sensitive entities are masked before sharing with external AI models.`
        : `${exposedCount} entity group(s) currently unmasked — note that API keys and credentials remain redacted in exports for safety.`;

  return {
    segments,
    counts,
    safeExportText,
    exposedCount,
    riskSummary,
  };
}

export function buildSaferPrompt(safeExportText: string): string {
  const cleaned = safeExportText.trim();
  if (!cleaned) return "";

  return [
    "Task: Review the redacted snippet below and provide safe technical guidance.",
    "Constraints:",
    "- Do NOT request, infer, or reconstruct any [REDACTED] values.",
    "- Flag any remaining security risks or policy violations.",
    "",
    "--- Redacted Context ---",
    cleaned,
  ].join("\n");
}
