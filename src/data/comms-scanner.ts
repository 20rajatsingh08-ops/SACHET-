import {
  maskSecretsInText,
  redactUrlQueryParams,
} from "@/lib/redaction-guard";
import type {
  EmailHeaderCheck,
  EmailScanResult,
  MessageScanResult,
  ScannerRiskLevel,
} from "@/types/scanners";

export interface MessageSample {
  id: string;
  label: string;
  channel: MessageScanResult["channel"];
  sender: string;
  body: string;
}

export const MESSAGE_SAMPLES: MessageSample[] = [
  {
    id: "parcel-sms",
    label: "Parcel Fee Smishing",
    channel: "sms",
    sender: "+1-555-019-4821",
    body: "URGENT: Your package is held at customs. Pay $2.99 redelivery fee within 2 hours at https://bit.ly/pkg-demo-fee?token=secret_829 or parcel will be returned.",
  },
  {
    id: "otp-lure",
    label: "Bank OTP Lure",
    channel: "sms",
    sender: "BANK-ALERT (alphanumeric)",
    body: "Unusual sign-in detected! Reply immediately with your 6-digit OTP code or verify password=demoPass123 at https://secure-bank-check.example/auth.",
  },
  {
    id: "crypto-chat",
    label: "Payment Scam Chat",
    channel: "whatsapp",
    sender: "+44-7700-900412",
    body: "Hey, quick favor — my wallet is locked. Send $500 via gift card / USDT right now and I'll double it back tonight!",
  },
  {
    id: "benign-msg",
    label: "Benign Team Ping",
    channel: "slack",
    sender: "@alex.morgan",
    body: "Quick reminder: our design token review starts at 3:00 PM in room 4B. No links or action needed beforehand.",
  },
];

export interface ExtractedLinkItem {
  url: string;
  redacted: boolean;
  status: "flagged" | "unverified" | "ok";
  note: string;
}

export interface ExtendedMessageResult extends MessageScanResult {
  senderHint: string;
  correlationNote: string;
  indicatorChips: string[];
  linkItems: ExtractedLinkItem[];
  maskedCount: number;
}

export function buildMockMessageResult(
  channel: MessageScanResult["channel"],
  sender: string,
  rawBody: string
): ExtendedMessageResult {
  const redaction = maskSecretsInText(rawBody);
  const urlMatches = rawBody.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) ?? [];
  const lower = rawBody.toLowerCase();

  const indicatorChips: string[] = [];
  if (/urgent|immediately|within \d+ hour|act now|final warning/i.test(lower)) {
    indicatorChips.push("High Urgency");
  }
  if (/pay|fee|gift card|usdt|wire|crypto|\$\d+/i.test(lower)) {
    indicatorChips.push("Payment / Fee Lure");
  }
  if (/otp|code|password|verify|pin|sign-in/i.test(lower)) {
    indicatorChips.push("Credential / OTP Request");
  }
  if (/bit\.ly|tinyurl|t\.co|short/i.test(lower)) {
    indicatorChips.push("Shortened URL");
  }
  if (redaction.hasSecrets) {
    indicatorChips.push("Secret Token Masked");
  }

  const linkItems: ExtractedLinkItem[] = urlMatches.map((raw) => {
    const safeUrl = redactUrlQueryParams(raw);
    const isShort = /bit\.ly|tinyurl|t\.co/i.test(raw);
    const isSuspicious = isShort || /verify|auth|bank-check|fee/i.test(raw);
    return {
      url: safeUrl,
      redacted: safeUrl !== raw,
      status: isSuspicious ? "flagged" : "unverified",
      note: isShort
        ? "Shortened link obscures final destination host."
        : isSuspicious
          ? "Contains credential/payment keywords associated with smishing."
          : "External link not independently verified in mock preview.",
    };
  });

  const urgencyScore = Math.min(100, indicatorChips.length * 24 + (linkItems.some((l) => l.status === "flagged") ? 18 : 0));

  let riskLevel: ScannerRiskLevel = "low";
  let confidencePercent: number | null = 86;
  let confidenceBand: MessageScanResult["confidenceBand"] = "high";
  if (indicatorChips.length >= 3 || (indicatorChips.length >= 2 && linkItems.length > 0)) {
    riskLevel = "critical";
    confidencePercent = 93;
  } else if (indicatorChips.length >= 2) {
    riskLevel = "high";
    confidencePercent = 84;
  } else if (indicatorChips.length === 1) {
    riskLevel = "medium";
    confidencePercent = 68;
    confidenceBand = "moderate";
  }

  const senderLabel = sender.trim() || "Unknown sender";
  const hasAlphanumeric = /alert|bank|support|info/i.test(senderLabel);

  return {
    taskId: `msg_${Date.now().toString(36).slice(-6)}`,
    scanner: "message",
    transport: "polling",
    jobState: "complete",
    channel,
    riskLevel,
    confidencePercent,
    confidenceBand,
    trustStatus: riskLevel === "low" ? "verified" : "evidence-only",
    sanitizedPreview: redaction.sanitized,
    maskedCount: redaction.totalMasked,
    lureCategories: indicatorChips,
    extractedLinks: linkItems.map((l) => l.url),
    linkItems,
    indicatorChips,
    urgencyScore,
    senderHint: senderLabel,
    correlationNote: hasAlphanumeric
      ? "Alphanumeric sender IDs can be spoofed in SMS networks and cannot be correlated to a verified carrier identity."
      : sender.trim()
        ? "Sender phone/handle has no verified reputation history in this offline preview — treat unexpected payment requests skeptically."
        : "No sender provided — carrier/handle correlation marked unknown.",
    headline:
      riskLevel === "critical" || riskLevel === "high"
        ? "Strong scam & social engineering cues detected"
        : riskLevel === "medium"
          ? "Suspicious phrasing warrants verification"
          : "No obvious scam markers found",
    summary:
      riskLevel === "low"
        ? "Local heuristics did not detect payment pressure, credential requests, or shortened lure links."
        : "Combination of urgency language, payment or OTP requests, and obfuscated links matches common messaging scams.",
    evidence: indicatorChips.map((chip, idx) => ({
      id: `msg-ev-${idx}`,
      label: chip,
      detail: `Pattern flagged in ${channel.toUpperCase()} message preview.`,
      severity: riskLevel,
    })),
    unknowns: [
      "Carrier STIR/SHAKEN attestation and SIM-swap telemetry are unavailable in preview mode",
      "End-to-end encrypted chat history cannot be accessed without your explicit copy/paste",
    ],
    limitations: [
      "Message scanning only inspects text you explicitly paste — SACHET never intercepts E2EE chats.",
      "Always verify urgent money or OTP requests via a known, independent phone number.",
    ],
    recommendations:
      riskLevel === "low"
        ? ["Remain cautious if an unexpected follow-up asks for credentials or money."]
        : [
            "Do not tap shortened links or share OTP verification codes",
            "Verify the request directly with the official organization or contact",
          ],
    createdAt: new Date().toISOString(),
  };
}

export interface EmailSample {
  id: string;
  label: string;
  sender: string;
  replyTo: string;
  subject: string;
  body: string;
  attachments: string;
  headerPreset: "spoof" | "warn" | "pass";
}

export const EMAIL_SAMPLES: EmailSample[] = [
  {
    id: "payroll-bec",
    label: "Payroll BEC Spoof",
    sender: "ceo-office@acme-support.example",
    replyTo: "urgent-payout@gmail.example",
    subject: "URGENT: Update direct deposit routing before 5 PM",
    body: "Please update payroll immediately for Alex Morgan. Temporary auth token: sk-demo1234567890abcdef and reply with confirmation.",
    attachments: "Payroll_Form.pdf.iso, Routing_Details.xlsm",
    headerPreset: "spoof",
  },
  {
    id: "invoice-lookalike",
    label: "Lookalike Invoice",
    sender: "billing@m1crosoft-invoices.example",
    replyTo: "billing@m1crosoft-invoices.example",
    subject: "Overdue Invoice #INV-99812 — Service suspension warning",
    body: "Your subscription payment failed. Pay within 24 hours at https://billing-m1crosoft-invoices.example/pay or access stops.",
    attachments: "Invoice_99812.zip",
    headerPreset: "warn",
  },
  {
    id: "clean-digest",
    label: "Verified Digest",
    sender: "security-digest@cyberguard.ai",
    replyTo: "security-digest@cyberguard.ai",
    subject: "Weekly Security Posture Summary — Week 52",
    body: "Your workspace completed 1,284 scans this week with zero unmasked data leaks detected. Review details inside your dashboard.",
    attachments: "Posture_Summary.pdf",
    headerPreset: "pass",
  },
];

export interface AttachmentRiskItem {
  name: string;
  severity: ScannerRiskLevel;
  reason: string;
}

export interface ExtendedEmailResult extends EmailScanResult {
  replyTo: string;
  senderMismatch: boolean;
  sanitizedBodyPreview: string;
  attachmentItems: AttachmentRiskItem[];
  extractedLinks: ExtractedLinkItem[];
}

function classifyAttachment(name: string): AttachmentRiskItem {
  const lower = name.toLowerCase();
  if (/\.(pdf|docx?|txt)\.(iso|exe|bat|scr|js|vbs|lnk)$/i.test(lower)) {
    return {
      name,
      severity: "critical",
      reason: "Double extension disguises an executable or disk-image payload.",
    };
  }
  if (/\.(xlsm|docm|pptm|iso|exe|scr|ps1|bat)$/i.test(lower)) {
    return {
      name,
      severity: "high",
      reason: "Macro-enabled or executable format frequently abused in droppers.",
    };
  }
  if (/\.(zip|rar|7z)$/i.test(lower)) {
    return {
      name,
      severity: "medium",
      reason: "Compressed archive may conceal password-protected payloads.",
    };
  }
  return {
    name,
    severity: "low",
    reason: "Standard document format — still scan before opening unexpected files.",
  };
}

export function buildMockEmailResult(input: {
  sender: string;
  replyTo: string;
  subject: string;
  body: string;
  attachments: string;
  headerPreset?: "spoof" | "warn" | "pass";
}): ExtendedEmailResult {
  const sender = input.sender.trim() || "unknown@example.invalid";
  const replyTo = input.replyTo.trim() || sender;
  const senderDomain = sender.split("@")[1]?.toLowerCase() ?? "";
  const replyDomain = replyTo.split("@")[1]?.toLowerCase() ?? "";
  const senderMismatch = Boolean(senderDomain && replyDomain && senderDomain !== replyDomain);

  const combinedText = `${input.subject}\n${input.body}`;
  const redaction = maskSecretsInText(combinedText);

  const attachmentNames = input.attachments
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const attachmentItems = attachmentNames.map(classifyAttachment);

  const urlMatches = input.body.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) ?? [];
  const extractedLinks: ExtractedLinkItem[] = urlMatches.map((raw) => {
    const safeUrl = redactUrlQueryParams(raw);
    const flagged = /m1crosoft|pay|verify|auth|bit\.ly/i.test(raw);
    return {
      url: safeUrl,
      redacted: safeUrl !== raw,
      status: flagged ? "flagged" : "unverified",
      note: flagged
        ? "URL matches lookalike or billing-lure indicators."
        : "External link unverified in mock preview.",
    };
  });

  const isSpoofPreset =
    input.headerPreset === "spoof" ||
    senderMismatch ||
    /m1crosoft|micros0ft|acme-support/i.test(senderDomain);

  const headerChecks: EmailHeaderCheck[] = isSpoofPreset
    ? [
        { name: "SPF", status: "fail", detail: "Origin IP not authorized by claimed domain policy." },
        { name: "DKIM", status: "warn", detail: "Signature selector missing or domain misaligned." },
        { name: "DMARC", status: "fail", detail: "Failed alignment against From header domain." },
        {
          name: "Reply-To Alignment",
          status: senderMismatch ? "fail" : "warn",
          detail: senderMismatch
            ? `Reply-To (${replyDomain}) differs from sender (${senderDomain}).`
            : "Sender domain resembles a brand lookalike pattern.",
        },
      ]
    : input.headerPreset === "pass"
      ? [
          { name: "SPF", status: "pass", detail: "Sending IP matches published SPF record (evidence only)." },
          { name: "DKIM", status: "pass", detail: "Valid cryptographic header signature (evidence only)." },
          { name: "DMARC", status: "pass", detail: "Domain alignment passed — not proof of benign intent." },
          { name: "Reply-To Alignment", status: "pass", detail: "Reply-To domain matches From header." },
        ]
      : [
          { name: "SPF", status: "unknown", detail: "Raw Received headers not supplied in paste preview." },
          { name: "DKIM", status: "unknown", detail: "Cryptographic DKIM-Signature header not provided." },
          { name: "DMARC", status: "warn", detail: "Cannot evaluate DMARC alignment without full headers." },
          {
            name: "Reply-To Alignment",
            status: senderMismatch ? "fail" : "pass",
            detail: senderMismatch
              ? `Reply-To (${replyDomain}) differs from sender (${senderDomain}).`
              : "Domains match on visible sender fields.",
          },
        ];

  const hasCriticalAttachment = attachmentItems.some((a) => a.severity === "critical");
  const hasHighAttachment = attachmentItems.some((a) => a.severity === "high");

  let riskLevel: ScannerRiskLevel = "low";
  let confidencePercent: number | null = 88;
  let confidenceBand: EmailScanResult["confidenceBand"] = "high";

  if (hasCriticalAttachment || (senderMismatch && /urgent|payroll|wire/i.test(combinedText))) {
    riskLevel = "critical";
    confidencePercent = 95;
  } else if (hasHighAttachment || isSpoofPreset) {
    riskLevel = "high";
    confidencePercent = 87;
  } else if (extractedLinks.some((l) => l.status === "flagged")) {
    riskLevel = "medium";
    confidencePercent = 73;
    confidenceBand = "moderate";
  }

  return {
    taskId: `eml_${Date.now().toString(36).slice(-6)}`,
    scanner: "email",
    transport: "polling",
    jobState: "complete",
    riskLevel,
    confidencePercent,
    confidenceBand,
    trustStatus: input.headerPreset === "pass" ? "evidence-only" : isSpoofPreset ? "evidence-only" : "unverified",
    subjectPreview: input.subject.trim() || "(No subject)",
    senderAddress: sender,
    replyTo,
    senderMismatch,
    sanitizedBodyPreview: maskSecretsInText(input.body).sanitized,
    headerChecks,
    suspiciousAttachments: attachmentItems.filter((a) => a.severity !== "low").map((a) => a.name),
    attachmentItems,
    extractedLinks,
    maskedEntityCount: redaction.totalMasked,
    headline:
      riskLevel === "critical"
        ? "High-risk email spoofing or malicious attachment detected"
        : riskLevel === "high"
          ? "Sender impersonation & risky content flagged"
          : riskLevel === "medium"
            ? "Caution advised — verify sender & links"
            : "Header alignment looks consistent (evidence only)",
    summary:
      "SPF, DKIM, and DMARC checks are reported as authentication evidence — compromised legitimate accounts can still pass all three checks.",
    evidence: [
      ...(senderMismatch
        ? [
            {
              id: "mismatch",
              label: "Reply-To Domain Mismatch",
              detail: `${senderDomain} → ${replyDomain}`,
              severity: "critical" as ScannerRiskLevel,
            },
          ]
        : []),
      ...attachmentItems
        .filter((a) => a.severity !== "low")
        .map((a, idx) => ({
          id: `att-${idx}`,
          label: `Risky Attachment: ${a.name}`,
          detail: a.reason,
          severity: a.severity,
        })),
    ],
    unknowns: [
      "Full cryptographic header verification requires raw .eml source",
      "A valid SPF/DKIM/DMARC pass never guarantees an email account wasn't compromised",
    ],
    limitations: [
      "SPF, DKIM, and DMARC are technical authentication evidence — NOT proof of trustworthiness or safe intent.",
      "Potential secrets and PII are masked locally in the displayed body preview.",
    ],
    recommendations:
      riskLevel === "low"
        ? ["Confirm unusual financial or credential requests independently."]
        : [
            "Do not open flagged attachments or reply with payroll/banking details",
            "Verify directly with the sender using a trusted phone number or directory",
          ],
    createdAt: new Date().toISOString(),
  };
}
