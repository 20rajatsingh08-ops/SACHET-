import type {
  AlertSeverity,
} from "@/types/app";
import type {
  IncidentPlaybookStep,
  IncidentRecord,
} from "@/lib/api/contracts";

export type IncidentTypeKey =
  | "suspicious_link"
  | "exposed_password"
  | "sensitive_document"
  | "payment_scam"
  | "impersonation"
  | "account_takeover";

export interface IncidentTypeOption {
  id: IncidentTypeKey;
  label: string;
  description: string;
  defaultSeverity: AlertSeverity;
  officialResource: {
    label: string;
    href: string;
  };
}

export const INCIDENT_GUARDRAIL_NOTICE =
  "SACHET never executes automatic account changes, password resets, or financial transactions. Every recovery step requires your explicit manual action.";

export const INCIDENT_TYPE_OPTIONS: IncidentTypeOption[] = [
  {
    id: "suspicious_link",
    label: "Suspicious Link",
    description: "Clicked or received a phishing or lookalike URL.",
    defaultSeverity: "high",
    officialResource: {
      label: "CISA Phishing Guidance",
      href: "https://www.cisa.gov/secure-our-world/recognize-and-report-phishing",
    },
  },
  {
    id: "exposed_password",
    label: "Exposed Password",
    description: "Password or API secret leaked in email, chat, or prompt.",
    defaultSeverity: "critical",
    officialResource: {
      label: "Have I Been Pwned",
      href: "https://haveibeenpwned.com/",
    },
  },
  {
    id: "sensitive_document",
    label: "Sensitive Document",
    description: "Confidential file uploaded or shared externally by mistake.",
    defaultSeverity: "high",
    officialResource: {
      label: "NIST Incident Guide",
      href: "https://csrc.nist.gov/projects/computer-security-incident-handling",
    },
  },
  {
    id: "payment_scam",
    label: "Payment Scam",
    description: "Fraudulent invoice, wire transfer, gift card, or crypto lure.",
    defaultSeverity: "critical",
    officialResource: {
      label: "FTC ReportFraud",
      href: "https://reportfraud.ftc.gov/",
    },
  },
  {
    id: "impersonation",
    label: "Impersonation",
    description: "Fake executive, support desk, or deepfake voice/video lure.",
    defaultSeverity: "high",
    officialResource: {
      label: "FBI IC3 Portal",
      href: "https://www.ic3.gov/",
    },
  },
  {
    id: "account_takeover",
    label: "Account Takeover",
    description: "Unauthorized sign-in, MFA fatigue, or session hijacking.",
    defaultSeverity: "critical",
    officialResource: {
      label: "IdentityTheft.gov",
      href: "https://www.identitytheft.gov/",
    },
  },
];

export const PLAYBOOK_TEMPLATES: Record<
  IncidentTypeKey,
  Omit<IncidentPlaybookStep, "status">[]
> = {
  suspicious_link: [
    {
      id: "sl-1",
      label: "Disconnect & close suspicious tab",
      detail: "Close the page immediately without entering credentials or downloading files.",
    },
    {
      id: "sl-2",
      label: "Reset credentials if entered",
      detail: "If any password was submitted, update it from a clean device and revoke active sessions.",
    },
    {
      id: "sl-3",
      label: "Enable or verify MFA",
      detail: "Confirm hardware key or authenticator-app MFA is active on the affected account.",
    },
    {
      id: "sl-4",
      label: "Report domain to IT / browser",
      detail: "Share the redacted URL with your workspace security team to block across endpoints.",
    },
  ],
  exposed_password: [
    {
      id: "ep-1",
      label: "Rotate the exposed credential immediately",
      detail: "Generate a unique, high-entropy password or revoke and re-issue the leaked API token.",
    },
    {
      id: "ep-2",
      label: "Revoke active sessions & OAuth tokens",
      detail: "Log out of all connected devices and invalidate stale refresh tokens.",
    },
    {
      id: "ep-3",
      label: "Audit recent access logs",
      detail: "Check sign-in history and API usage spikes since the estimated exposure time.",
    },
    {
      id: "ep-4",
      label: "Update password reuse locations",
      detail: "Replace any matching password used on email, banking, or cloud services.",
    },
  ],
  sensitive_document: [
    {
      id: "sd-1",
      label: "Revoke external sharing link",
      detail: "Disable public or third-party link access immediately in document permissions.",
    },
    {
      id: "sd-2",
      label: "Inventory exposed entities",
      detail: "Run the text copy through Privacy Guardian (/privacy) to confirm exposed PII or keys.",
    },
    {
      id: "sd-3",
      label: "Notify data owner / legal contact",
      detail: "Escalate if regulated customer, financial, or health data was included.",
    },
  ],
  payment_scam: [
    {
      id: "ps-1",
      label: "Contact your bank or card issuer directly",
      detail: "Use the official phone number on the back of your card to freeze or dispute charges.",
    },
    {
      id: "ps-2",
      label: "Preserve redacted evidence",
      detail: "Keep screenshots of invoices, wallet addresses, and headers for fraud investigation.",
    },
    {
      id: "ps-3",
      label: "File an official fraud report",
      detail: "Submit details to FTC ReportFraud, your local police cyber unit, or FBI IC3.",
    },
  ],
  impersonation: [
    {
      id: "im-1",
      label: "Verify identity out-of-band",
      detail: "Call back using a known directory number — never the number inside the message.",
    },
    {
      id: "im-2",
      label: "Warn colleagues or contacts",
      detail: "Alert affected teams that a lookalike email, SMS, or voice clone is active.",
    },
    {
      id: "im-3",
      label: "Report spoofed account to platform",
      detail: "Flag the impersonating handle or domain directly with the hosting provider.",
    },
  ],
  account_takeover: [
    {
      id: "at-1",
      label: "Recover account via official portal",
      detail: "Use the provider's verified recovery flow to regain ownership and lock out attackers.",
    },
    {
      id: "at-2",
      label: "Remove unknown MFA & recovery emails",
      detail: "Inspect security settings for unauthorized phone numbers, forwarding rules, or app passwords.",
    },
    {
      id: "at-3",
      label: "Review email forwarding & financial links",
      detail: "Disable suspicious inbox forwarding rules and notify linked banking institutions.",
    },
  ],
};

export const INITIAL_INCIDENTS: IncidentRecord[] = [
  {
    id: "inc-401",
    title: "Lookalike Microsoft Sign-In Portal",
    summary:
      "Chrome MV3 blocked micros0ft-verify-auth.example before credentials were submitted.",
    severity: "critical",
    status: "open",
    source: "website",
    detectedAt: "12 min ago",
    confidencePercent: 96,
    affectedAsset: "micros0ft-verify-auth.example",
    reportId: "rpt-phish-001",
    playbook: PLAYBOOK_TEMPLATES.suspicious_link.map((step, i) => ({
      ...step,
      status: i === 0 ? "done" : "todo",
    })),
  },
  {
    id: "inc-402",
    title: "Exposed Demo API Key in Prompt",
    summary:
      "Secret-like credential string flagged and masked inside outbound AI prompt audit.",
    severity: "high",
    status: "triaging",
    source: "privacy",
    detectedAt: "44 min ago",
    confidencePercent: 92,
    affectedAsset: "API Key [API_KEY_REDACTED]",
    reportId: "rpt-prompt-002",
    playbook: PLAYBOOK_TEMPLATES.exposed_password.map((step) => ({
      ...step,
      status: "todo",
    })),
  },
  {
    id: "inc-403",
    title: "Unverified Internal Redirect Link",
    summary:
      "Private intranet URL could not be externally scanned — awaiting manual owner confirmation.",
    severity: "medium",
    status: "contained",
    source: "website",
    detectedAt: "3 hr ago",
    confidencePercent: 48,
    affectedAsset: "admin-panel.internal",
    reportId: "rpt-private-003",
    playbook: PLAYBOOK_TEMPLATES.suspicious_link.map((step, i) => ({
      ...step,
      status: i < 2 ? "done" : "todo",
    })),
  },
];
