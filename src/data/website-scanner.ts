import { redactUrlQueryParams } from "@/lib/redaction-guard";
import type { WebsiteScanResult } from "@/types/scanners";

export interface WebsiteSample {
  id: string;
  label: string;
  url: string;
}

export const WEBSITE_SAMPLES: WebsiteSample[] = [
  {
    id: "lookalike",
    label: "Lookalike Login",
    url: "https://micros0ft-verify-auth.example/login?token=demo_tok_9921",
  },
  {
    id: "shortlink",
    label: "Shortened Redirect",
    url: "http://bit.ly/demo-account-alert",
  },
  {
    id: "private",
    label: "Private Host",
    url: "https://admin-panel.internal/settings",
  },
  {
    id: "official",
    label: "Official Domain",
    url: "https://www.microsoft.com/en-us/security",
  },
];

export interface ExtendedWebsiteResult extends WebsiteScanResult {
  saferAlternativeUrl?: string;
  saferAlternativeNote: string;
  dnsStatus: "suspicious" | "normal" | "unverified";
  dnsSummary: string;
  lookalikeStatus: "flagged" | "clear" | "unverified";
  lookalikeSummary: string;
  tlsSummary: string;
}

export function normalizeUrlPreview(raw: string): {
  normalized: string;
  protocol: string;
  host: string;
  hadRedactions: boolean;
} | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    parsed.hostname = parsed.hostname.toLowerCase();
    const rawStr = parsed.toString();
    const redacted = redactUrlQueryParams(rawStr);
    return {
      normalized: redacted,
      protocol: parsed.protocol.replace(":", "").toUpperCase(),
      host: parsed.hostname,
      hadRedactions: redacted !== rawStr,
    };
  } catch {
    return null;
  }
}

export function buildMockWebsiteResult(rawInput: string): ExtendedWebsiteResult {
  const preview = normalizeUrlPreview(rawInput);
  const normalizedUrl = preview?.normalized ?? rawInput.trim();
  const host = preview?.host ?? rawInput.trim().toLowerCase();
  const isHttps = (preview?.protocol ?? "HTTPS") === "HTTPS";
  const taskId = `web_${Date.now().toString(36).slice(-6)}`;

  if (host.includes(".internal") || host === "localhost" || host === "127.0.0.1") {
    return {
      taskId,
      scanner: "website",
      transport: "sse",
      jobState: "complete",
      riskLevel: "unknown",
      confidencePercent: null,
      confidenceBand: "unverified",
      trustStatus: "unknown",
      normalizedUrl,
      domainAgeDays: null,
      tlsValid: null,
      dnsStatus: "unverified",
      dnsSummary: "Non-routable internal host — public RDAP/DNS records unavailable.",
      lookalikeStatus: "unverified",
      lookalikeSummary: "Unable to compare brand similarity for private addresses.",
      tlsSummary: "Certificate chain could not be inspected from outside your network.",
      saferAlternativeNote:
        "Confirm internal links directly through your IT directory or pinned corporate bookmarks.",
      headline: "Private host cannot be externally verified",
      summary:
        "Public DNS, RDAP registration age, and redirect telemetry are unavailable for internal or localhost addresses.",
      redirects: [
        {
          step: 1,
          url: normalizedUrl,
          statusCode: 0,
          flagged: false,
          note: "Probe stopped — private origin unreachable from public sandbox.",
        },
      ],
      evidence: [
        {
          id: "priv-host",
          label: "Private Host Detected",
          detail: "Hostname resolves outside public internet address space.",
          severity: "unknown",
        },
      ],
      unknowns: [
        "RDAP domain registration history unavailable",
        "External TLS certificate validity could not be confirmed",
      ],
      limitations: [
        "HTTPS presence alone never proves a website is safe or legitimate.",
        "Mock preview does not perform live outbound network probes.",
      ],
      recommendations: [
        "Verify the URL inside your organization's SSO launcher",
      ],
      createdAt: new Date().toISOString(),
    };
  }

  if (host.includes("micros0ft") || host.includes("verify-auth")) {
    return {
      taskId,
      scanner: "website",
      transport: "sse",
      jobState: "complete",
      riskLevel: "critical",
      confidencePercent: 96,
      confidenceBand: "high",
      trustStatus: "evidence-only",
      normalizedUrl,
      domainAgeDays: 2,
      tlsValid: true,
      impersonationTarget: "microsoft.com",
      dnsStatus: "suspicious",
      dnsSummary: "Newly registered domain (2 days old) with privacy-shielded RDAP contact.",
      lookalikeStatus: "flagged",
      lookalikeSummary: "Homograph digit swap detected: '0' replaces 'o' mimicking microsoft.com.",
      tlsSummary:
        "Valid DV HTTPS certificate issued 1 day ago — HTTPS only encrypts traffic and does NOT prove trustworthiness.",
      saferAlternativeUrl: "https://www.microsoft.com/en-us/security",
      saferAlternativeNote:
        "Navigate directly to the verified official domain instead of following this link.",
      headline: "Deceptive lookalike login domain detected",
      summary:
        "Strong phishing indicators: freshly registered homograph domain impersonating a major identity provider behind a valid HTTPS certificate.",
      redirects: [
        {
          step: 1,
          url: normalizedUrl,
          statusCode: 302,
          flagged: true,
          note: "Temporary redirect stripping referrer header.",
        },
        {
          step: 2,
          url: "https://auth-relay-gate.example/sso?state=[REDACTED]",
          statusCode: 302,
          flagged: true,
          note: "Intermediate relay domain (< 7 days old).",
        },
        {
          step: 3,
          url: "https://login-capture-demo.example/signin",
          statusCode: 200,
          flagged: true,
          note: "Credential form POSTs to unrelated origin.",
        },
      ],
      evidence: [
        {
          id: "homograph",
          label: "Lookalike Brand Swap",
          detail: "Detected 'micros0ft' character substitution targeting microsoft.com.",
          severity: "critical",
        },
        {
          id: "age",
          label: "Domain Age < 48 Hours",
          detail: "Phishing kits frequently rotate freshly issued domains.",
          severity: "high",
        },
        {
          id: "redacted-query",
          label: "Sensitive Query Parameter",
          detail: "Query token masked locally before display and history storage.",
          severity: "medium",
        },
      ],
      unknowns: [
        "Final runtime JS behavior after authentication POST was not executed",
      ],
      limitations: [
        "HTTPS encryption only prevents eavesdropping — attackers routinely obtain free TLS certificates.",
      ],
      recommendations: [
        "Do not enter passwords or MFA codes on this domain",
        "Use the safer official alternative link below",
      ],
      createdAt: new Date().toISOString(),
    };
  }

  if (host.includes("bit.ly") || !isHttps) {
    return {
      taskId,
      scanner: "website",
      transport: "sse",
      jobState: "complete",
      riskLevel: "medium",
      confidencePercent: 72,
      confidenceBand: "moderate",
      trustStatus: "unverified",
      normalizedUrl,
      domainAgeDays: 42,
      tlsValid: isHttps,
      dnsStatus: "suspicious",
      dnsSummary: "URL shortener masks final destination host until followed.",
      lookalikeStatus: "unverified",
      lookalikeSummary: "Cannot confirm target brand until final landing host is resolved.",
      tlsSummary: isHttps
        ? "Shortener uses HTTPS, which does NOT guarantee destination safety."
        : "Unencrypted HTTP connection detected — traffic can be intercepted.",
      saferAlternativeNote:
        "Contact the sender directly through a verified channel to confirm the real URL before clicking.",
      headline: "Masked redirect requires caution",
      summary:
        "Shortened or unencrypted links obscure the real destination and are commonly abused in SMS and email lures.",
      redirects: [
        {
          step: 1,
          url: normalizedUrl,
          statusCode: 301,
          flagged: true,
          note: "Short-link service obscures final hostname.",
        },
        {
          step: 2,
          url: "https://unverified-destination.example/landing",
          statusCode: 200,
          flagged: false,
          note: "Destination unverified in offline mock preview.",
        },
      ],
      evidence: [
        {
          id: "shortlink",
          label: "Destination Obfuscation",
          detail: "Shortened link prevents visual verification prior to click.",
          severity: "medium",
        },
      ],
      unknowns: [
        "Actual final landing page reputation outside mock dataset",
        "Whether redirect target rotates by user-agent or geography",
      ],
      limitations: [
        "HTTPS alone does not verify who operates a domain or its intent.",
      ],
      recommendations: [
        "Expand shortened links before visiting on trusted devices",
      ],
      createdAt: new Date().toISOString(),
    };
  }

  return {
    taskId,
    scanner: "website",
    transport: "sse",
    jobState: "complete",
    riskLevel: "low",
    confidencePercent: 89,
    confidenceBand: "high",
    trustStatus: "verified",
    normalizedUrl,
    domainAgeDays: 9400,
    tlsValid: true,
    dnsStatus: "normal",
    dnsSummary: "Long-standing established domain with consistent DNS/RDAP history.",
    lookalikeStatus: "clear",
    lookalikeSummary: "No typosquat or homograph character swaps detected.",
    tlsSummary:
      "Valid TLS certificate present. Remember: HTTPS alone never guarantees every page or download is trustworthy.",
    saferAlternativeUrl: normalizedUrl,
    saferAlternativeNote:
      "Always bookmark trusted domains rather than relying solely on emailed links.",
    headline: "No immediate phishing signals detected",
    summary:
      "Established domain age, clean redirect chain, and zero homograph indicators in this preview check.",
    redirects: [
      {
        step: 1,
        url: normalizedUrl,
        statusCode: 200,
        flagged: false,
        note: "Direct response — no suspicious intermediate hops.",
      },
    ],
    evidence: [
      {
        id: "age-ok",
        label: "Established Domain History",
        detail: "Domain age exceeds multiple years with stable ownership.",
        severity: "low",
      },
    ],
    unknowns: [
      "Dynamic third-party scripts loaded at runtime are not inspected in preview mode",
    ],
    limitations: [
      "Even trusted domains can host compromised user-uploaded content or open redirects.",
    ],
    recommendations: [
      "Verify the exact URL bar before signing in",
    ],
    createdAt: new Date().toISOString(),
  };
}
