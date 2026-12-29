import { getApiBaseUrl } from '@/lib/env';

export type DocChapterIcon =
  | 'book'
  | 'terminal'
  | 'cpu'
  | 'plug'
  | 'layers'
  | 'shield'
  | 'code'
  | 'wrench';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface DocCta {
  label: string;
  href: string;
  variant: 'primary' | 'secondary' | 'ghost';
  external?: boolean;
}

export interface DocItem {
  id: string;
  title: string;
  description: string;
  badge?: string;
  method?: HttpMethod;
  endpoint?: string;
  codeSample?: string;
  href?: string;
  tags?: string[];
}

export interface DocGroup {
  id: string;
  title: string;
  description: string;
  items: DocItem[];
}

export interface DocChapter {
  number: string;
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: DocChapterIcon;
  groups: DocGroup[];
}

export interface WorkflowStep {
  step: number;
  stage: string;
  title: string;
  description: string;
}

export interface SecurityGuardrail {
  id: string;
  title: string;
  principle: string;
  enforcement: string;
}

export function resolveBackendDocsUrl(): string {
  const apiUrl = getApiBaseUrl();
  const origin = apiUrl.replace(/\/api\/v1\/?$/, '');
  return `${origin}/docs`;
}

export const DOCS_HERO = {
  badge: 'SACHET Reference',
  title: 'SACHET Documentation',
  subtitle: 'Developer & API Reference',
  summary:
    "Explore SACHET's cybersecurity platform, REST APIs, 12 specialized AI agents, integration connectors, and security architecture. Everything developers need to understand, integrate, and build with SACHET Intelligence.",
  ctas: [
    {
      label: 'Open Backend Swagger UI',
      href: resolveBackendDocsUrl(),
      variant: 'primary' as const,
      external: true,
    },
    {
      label: 'Explore API Reference',
      href: '#api-reference',
      variant: 'secondary' as const,
    },
    {
      label: 'Configure Integrations',
      href: '/integrations',
      variant: 'ghost' as const,
    },
  ] satisfies DocCta[],
};

export const DOC_CHAPTERS: DocChapter[] = [
  {
    number: '01',
    id: 'getting-started',
    title: 'Getting Started',
    shortTitle: 'Getting Started',
    description:
      'Core concepts, architecture overview, local setup, and authentication fundamentals for building with SACHET.',
    icon: 'book',
    groups: [
      {
        id: 'getting-started-core',
        title: 'Foundations',
        description:
          'Start here to understand how SACHET evaluates multi-channel cybersecurity evidence.',
        items: [
          {
            id: 'intro-sachet',
            title: 'Introduction to SACHET',
            description:
              'Overview of SACHET Intelligence: a multi-agent cybersecurity platform built to assess links, messages, emails, media, and AI prompts with separated risk, confidence, and unknowns.',
            badge: 'Overview',
            tags: ['intro', 'overview', 'platform'],
          },
          {
            id: 'platform-overview',
            title: 'Platform Overview',
            description:
              'Covers the Next.js web workspace, FastAPI + LangGraph orchestration backend, PostgreSQL/pgvector data layer, Redis/Celery async workers, and Manifest V3 Chrome extension.',
            badge: 'Platform',
            tags: ['nextjs', 'fastapi', 'extension', 'architecture'],
          },
          {
            id: 'quick-start',
            title: 'Quick Start Guide',
            description:
              'Run your first scan locally against the FastAPI API and connect the web client using NEXT_PUBLIC_API_BASE_URL without mock fallbacks.',
            badge: 'Guide',
            codeSample: `curl -X POST http://127.0.0.1:8000/api/v1/scans/url \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com"}'`,
            tags: ['quickstart', 'curl', 'setup'],
          },
          {
            id: 'system-architecture',
            title: 'System Architecture',
            description:
              'End-to-end request lifecycle across intake connectors, pre-LLM redaction (AG-05), parallel LangGraph agent execution, composite risk scoring, and grounded explanation generation.',
            badge: 'Architecture',
            tags: ['langgraph', 'pipeline', 'postgres', 'redis'],
          },
          {
            id: 'auth-api-access',
            title: 'Authentication & API Access',
            description:
              'JWT bearer authentication with 401 refresh handling, user-scoped Row-Level Security (RLS) tenant isolation, and short-lived scoped tokens for the Chrome extension.',
            badge: 'Auth',
            tags: ['jwt', 'rls', 'security', 'tokens'],
          },
        ],
      },
    ],
  },
  {
    number: '02',
    id: 'api-reference',
    title: 'API Reference',
    shortTitle: 'API Reference',
    description:
      'Grouped REST endpoints for modality scanning, privacy checks, AI platform advisory, recommendations, threat intelligence, and incident response.',
    icon: 'terminal',
    groups: [
      {
        id: 'api-scans',
        title: 'Universal & Modality Scans',
        description:
          'Submit URLs, suspicious messages, raw emails, or media files and poll asynchronous scan jobs.',
        items: [
          {
            id: 'post-scans-url',
            title: 'Scan URL & Website',
            method: 'POST',
            endpoint: '/api/v1/scans/url',
            description:
              'Analyzes a URL for lookalike domains, redirect anomalies, SSRF-safe metadata, and threat-intelligence hits. HTTPS alone is never treated as safe.',
            codeSample: `{
  "url": "https://secure-login.example.com/verify",
  "context": "Received via SMS"
}`,
            tags: ['url', 'phishing', 'scan'],
          },
          {
            id: 'post-scans-message',
            title: 'Scan Message / SMS',
            method: 'POST',
            endpoint: '/api/v1/scans/message',
            description:
              'Evaluates SMS, WhatsApp, or chat text for urgency lures, OTP/KYC phishing, fake delivery traps, and embedded URLs with PII redaction.',
            codeSample: `{
  "text": "Urgent: verify your parcel fee at https://short.example",
  "channel": "sms"
}`,
            tags: ['sms', 'message', 'scam'],
          },
          {
            id: 'post-scans-email',
            title: 'Scan Email & Headers',
            method: 'POST',
            endpoint: '/api/v1/scans/email',
            description:
              'Inspects email content, From vs. Reply-To impersonation, and SPF/DKIM/DMARC headers strictly as evidence signals—never conclusive proof.',
            codeSample: `{
  "subject": "Action Required: Invoice Overdue",
  "body": "Please confirm payment details.",
  "headers": {}
}`,
            tags: ['email', 'bec', 'spf', 'dkim', 'dmarc'],
          },
          {
            id: 'post-scans-media',
            title: 'Scan Media Authenticity',
            method: 'POST',
            endpoint: '/api/v1/scans/media',
            description:
              'Queues isolated ClamAV/YARA-checked media inspection and returns a taskId. Single-model results preserve uncertainty and never declare absolute truth.',
            codeSample: `{
  "filename": "clip.mp4",
  "content_type": "video/mp4"
}`,
            tags: ['media', 'deepfake', 'async', 'upload'],
          },
          {
            id: 'get-scans-jobs',
            title: 'Poll Async Scan Job',
            method: 'GET',
            endpoint: '/api/v1/scans/jobs/{task_id}',
            description:
              'Returns job status, progress, partial findings, risk score, confidence band, and explicit unknowns for long-running Celery tasks.',
            tags: ['job', 'polling', 'sse', 'websocket'],
          },
        ],
      },
      {
        id: 'api-privacy-advisor',
        title: 'Privacy & AI Platform Advisor',
        description:
          'Detect sensitive data leakage before pasting into AI tools and compare official platform privacy policies.',
        items: [
          {
            id: 'post-privacy-check',
            title: 'Check Prompt or Document Privacy',
            method: 'POST',
            endpoint: '/api/v1/privacy/check',
            description:
              'Scans text or documents for API keys, tokens, credentials, and PII, returning safe redacted output and token-level diff metadata.',
            tags: ['privacy', 'pii', 'redaction', 'secrets'],
          },
          {
            id: 'post-ai-advisor-analyze',
            title: 'Analyze AI Platform Policy',
            method: 'POST',
            endpoint: '/api/v1/ai-advisor/analyze',
            description:
              'Evaluates a target AI tool against official policy documents with effective dates and limitations. Never claims any platform is 100% safe.',
            tags: ['ai-advisor', 'policy', 'rag'],
          },
          {
            id: 'post-ai-advisor-compare',
            title: 'Compare AI Platforms',
            method: 'POST',
            endpoint: '/api/v1/ai-advisor/compare',
            description:
              'Produces a side-by-side comparison of retention, training opt-out, enterprise controls, and policy freshness timestamps.',
            tags: ['ai-advisor', 'compare', 'governance'],
          },
          {
            id: 'post-recommendations-websites',
            title: 'Recommend Safer Website Alternatives',
            method: 'POST',
            endpoint: '/api/v1/recommendations/websites',
            description:
              'Suggests official, verified alternatives for risky or lookalike domains while preserving no-match and uncertainty disclaimers.',
            tags: ['recommendations', 'websites', 'alternatives'],
          },
          {
            id: 'post-recommendations-ai-tools',
            title: 'Recommend Safer AI Tools',
            method: 'POST',
            endpoint: '/api/v1/recommendations/ai-tools',
            description:
              'Recommends privacy-aligned AI tools with redacted prompt handoff so sensitive user inputs are scrubbed before transfer.',
            tags: ['recommendations', 'ai-tools', 'redaction'],
          },
        ],
      },
      {
        id: 'api-intel-reports',
        title: 'Threat Intelligence & Reports',
        description:
          'Lookup known indicators, correlate multi-channel activity, inspect assessments, and trigger guided response workflows.',
        items: [
          {
            id: 'threat-indicator-lookup',
            title: 'Threat Indicator Lookup',
            method: 'GET',
            endpoint: '/api/v1/threat-intel',
            description:
              'Paginated lookup across normalized domains, IPs, URLs, and hashes. Explicitly marks unmatched indicators as no-match (never safe).',
            tags: ['threat-intel', 'ioc', 'pagination'],
          },
          {
            id: 'cross-channel-correlation',
            title: 'Cross-Channel Threat Correlation',
            method: 'GET',
            endpoint: '/api/v1/integrations/correlations',
            description:
              'Links repeating masked indicators across Telegram, Gmail, Outlook, WhatsApp, SMS, YouTube, Instagram, and Facebook with confidence scores.',
            tags: ['correlation', 'ag-08', 'cross-channel'],
          },
          {
            id: 'security-risk-assessments',
            title: 'Security Risk Assessments',
            description:
              'Weighted composite risk model (R = 0.30T + 0.25B + 0.20I + 0.15C + 0.10S) reporting risk level, confidence band, and unknowns separately.',
            badge: 'Model',
            tags: ['risk', 'scoring', 'ag-09'],
          },
          {
            id: 'detailed-security-reports',
            title: 'Detailed Security Reports',
            method: 'GET',
            endpoint: '/api/v1/reports/{id}',
            description:
              'Returns finding-cited explanations (AG-10), freshness timestamps, redaction diffs, and export-safe sanitized briefs.',
            tags: ['reports', 'citations', 'ag-10'],
          },
          {
            id: 'incident-response-guidance',
            title: 'Incident Response Guidance',
            method: 'POST',
            endpoint: '/api/v1/incidents/playbooks',
            description:
              'Generates human-in-the-loop containment and recovery playbooks (AG-11) with zero automatic account or payment execution.',
            tags: ['incidents', 'playbooks', 'ag-11'],
          },
        ],
      },
    ],
  },
  {
    number: '03',
    id: 'ai-agent-architecture',
    title: 'AI Agent Architecture',
    shortTitle: 'AI Agents',
    description:
      'Complete catalog of SACHET’s 12 specialized AI agents (AG-01 through AG-12) and the Master LangGraph Orchestrator.',
    icon: 'cpu',
    groups: [
      {
        id: 'agents-catalog',
        title: 'Specialized AI Agents (AG-01 – AG-12)',
        description:
          'Each agent has isolated schemas, tools, service logic, and deterministic fallback behavior.',
        items: [
          {
            id: 'ag-01',
            badge: 'AG-01',
            title: 'URL & Website Intelligence Agent',
            description:
              'Analyzes URL structure, homoglyphs, redirects, domain signals, and SSRF-safe page metadata.',
            tags: ['ag-01', 'url', 'website'],
          },
          {
            id: 'ag-02',
            badge: 'AG-02',
            title: 'Communication Threat Agent',
            description:
              'Detects phishing, social engineering, urgency manipulation, and scam patterns in SMS, email, and chat text.',
            tags: ['ag-02', 'comms', 'phishing', 'sms', 'email'],
          },
          {
            id: 'ag-03',
            badge: 'AG-03',
            title: 'Identity Protection Agent',
            description:
              'Flags display-name spoofing, Reply-To mismatches, and brand/executive impersonation indicators.',
            tags: ['ag-03', 'identity', 'spoofing', 'impersonation'],
          },
          {
            id: 'ag-04',
            badge: 'AG-04',
            title: 'Media Authenticity Agent',
            description:
              'Performs metadata and forensic checks on images/video while preserving single-model uncertainty limits.',
            tags: ['ag-04', 'media', 'deepfake'],
          },
          {
            id: 'ag-05',
            badge: 'AG-05',
            title: 'Privacy Guardian Agent',
            description:
              'Mandatory pre-LLM redaction guard detecting secrets, API keys, credentials, and personal data.',
            tags: ['ag-05', 'privacy', 'redaction', 'pii'],
          },
          {
            id: 'ag-06',
            badge: 'AG-06',
            title: 'AI Platform Advisor Agent',
            description:
              'RAG-backed policy analyzer evaluating AI tool data handling, training defaults, and policy freshness dates.',
            tags: ['ag-06', 'ai-advisor', 'policy', 'rag'],
          },
          {
            id: 'ag-07',
            badge: 'AG-07',
            title: 'Threat Intelligence Agent',
            description:
              'Matches extracted indicators against curated threat feeds while enforcing no-match != safe.',
            tags: ['ag-07', 'threat-intel', 'ioc'],
          },
          {
            id: 'ag-08',
            badge: 'AG-08',
            title: 'Cross-Channel Correlation Agent',
            description:
              'Correlates hashed domains, handles, phone numbers, and file hashes across connected channels for the same user.',
            tags: ['ag-08', 'correlation', 'cross-channel'],
          },
          {
            id: 'ag-09',
            badge: 'AG-09',
            title: 'Risk Assessment Agent',
            description:
              'Computes composite risk score using R = 0.30T + 0.25B + 0.20I + 0.15C + 0.10S with separate confidence and unknowns.',
            tags: ['ag-09', 'risk', 'calibration'],
          },
          {
            id: 'ag-10',
            badge: 'AG-10',
            title: 'Explanation Agent',
            description:
              'Produces human-readable summaries where every claim is grounded to a specific finding ID and freshness timestamp.',
            tags: ['ag-10', 'explanation', 'citations'],
          },
          {
            id: 'ag-11',
            badge: 'AG-11',
            title: 'Incident Response Agent',
            description:
              'Builds step-by-step containment and recovery playbooks requiring explicit human approval for sensitive actions.',
            tags: ['ag-11', 'incident', 'playbook'],
          },
          {
            id: 'ag-12',
            badge: 'AG-12',
            title: 'Chrome Protection Agent',
            description:
              'Fast-path browser risk evaluator powering real-time MV3 extension warnings and safe alternative prompts.',
            tags: ['ag-12', 'chrome', 'extension'],
          },
        ],
      },
      {
        id: 'agent-orchestration',
        title: 'Agent Orchestration',
        description:
          'How LangGraph coordinates parallel execution, inter-agent contracts, and grounded reporting.',
        items: [
          {
            id: 'master-orchestrator',
            title: 'Master Orchestrator Architecture',
            description:
              'Routes incoming scan intents across 6 LangGraph workflows: website_scan, comms_scan, media_scan, privacy_scan, incident_response, and chrome_protection.',
            tags: ['orchestrator', 'langgraph', 'workflows'],
          },
          {
            id: 'agent-execution-workflow',
            title: 'Agent Execution Workflow',
            description:
              'Enforces deterministic input validation, mandatory AG-05 redaction prior to external LLM calls, and bounded retries with circuit-breaker fallbacks.',
            tags: ['workflow', 'circuit-breaker', 'fallback'],
          },
          {
            id: 'parallel-agent-processing',
            title: 'Parallel Agent Processing',
            description:
              'Runs independent domain, communication, identity, and threat-intelligence checks concurrently to keep scan latency low.',
            tags: ['parallel', 'latency', 'async'],
          },
          {
            id: 'inter-agent-communication',
            title: 'Inter-Agent Communication',
            description:
              'Typed Pydantic v2 finding envelopes pass evidence IDs, confidence scores, and explicit unknown reasons between agents.',
            tags: ['pydantic', 'contracts', 'schemas'],
          },
          {
            id: 'risk-assessment-pipeline',
            title: 'Risk Assessment Pipeline',
            description:
              'Aggregates threat, behavioral, identity, content, and source signals without collapsing uncertainty into false certainty.',
            tags: ['risk', 'pipeline', 'formula'],
          },
          {
            id: 'security-report-generation',
            title: 'Security Report Generation',
            description:
              'Synthesizes verified claims, redaction diffs, and next steps into export-safe JSON, Markdown, and UI briefs.',
            tags: ['reports', 'sanitization', 'export'],
          },
        ],
      },
    ],
  },
  {
    number: '04',
    id: 'integrations-connectors',
    title: 'Integrations & Connectors',
    shortTitle: 'Integrations',
    description:
      'Consent-first adapters that normalize signals from messaging, email, browser, and social platforms into SACHET workflows.',
    icon: 'plug',
    groups: [
      {
        id: 'connectors-list',
        title: 'Supported Connectors',
        description:
          'Every connector enforces explicit user consent, minimal permissions, and zero unconsented private scraping.',
        items: [
          {
            id: 'conn-chrome',
            title: 'Chrome Extension Integration',
            description:
              'Manifest V3 extension with activeTab + storage permissions, externally_connectable dashboard handoff, and zero form/password harvesting.',
            badge: 'MV3',
            href: '/integrations',
            tags: ['chrome', 'extension', 'mv3'],
          },
          {
            id: 'conn-gmail',
            title: 'Gmail & Email Integration',
            description:
              'Read-only OAuth scope (gmail.readonly) plus offline raw .eml/header parsing with SPF/DKIM/DMARC treated as evidence only.',
            badge: 'OAuth',
            href: '/integrations',
            tags: ['gmail', 'email', 'eml'],
          },
          {
            id: 'conn-outlook',
            title: 'Outlook Integration',
            description:
              'Microsoft Graph Mail.Read read-only connector with CSRF-protected OAuth state and encrypted token storage.',
            badge: 'OAuth',
            href: '/integrations',
            tags: ['outlook', 'microsoft', 'email'],
          },
          {
            id: 'conn-telegram',
            title: 'Telegram Integration',
            description:
              'Official Bot API webhook validating X-Telegram-Bot-Api-Secret-Token. Analyzes only messages explicitly sent or forwarded to the bot.',
            badge: 'Webhook',
            href: '/integrations',
            tags: ['telegram', 'bot', 'webhook'],
          },
          {
            id: 'conn-whatsapp',
            title: 'WhatsApp Integration',
            description:
              'E2EE-safe WhatsApp Business Cloud API forward-to-check webhook verified via HMAC-SHA256 signature.',
            badge: 'Webhook',
            href: '/integrations',
            tags: ['whatsapp', 'hmac', 'webhook'],
          },
          {
            id: 'conn-youtube',
            title: 'YouTube Analysis Integration',
            description:
              'SSRF-safe video ID parser inspecting snippet descriptions, external shorteners, and crypto/giveaway scam indicators.',
            badge: 'API',
            href: '/integrations',
            tags: ['youtube', 'scam', 'links'],
          },
          {
            id: 'conn-sms',
            title: 'SMS Security Integration',
            description:
              'Android Share-Sheet and manual-paste intake requiring explicit consent_verified=true. Redacts phone numbers and OTPs before LLM calls.',
            badge: 'Consent',
            href: '/integrations',
            tags: ['sms', 'android', 'consent'],
          },
          {
            id: 'conn-social',
            title: 'Social Media Share-to-Check Integration',
            description:
              'Share-to-check intake for Instagram and Facebook posts, profiles, captions, and screenshots. Zero private DMs or unauthorized scraping.',
            badge: 'Share',
            href: '/integrations',
            tags: ['instagram', 'facebook', 'social'],
          },
          {
            id: 'conn-webhooks',
            title: 'Webhook Configuration',
            description:
              'Constant-time secret/HMAC verification, update deduplication (replay protection), payload size bounds, and per-sender rate limiting.',
            badge: 'SecOps',
            tags: ['webhook', 'hmac', 'rate-limit'],
          },
          {
            id: 'conn-permissions',
            title: 'Integration Permissions & Status',
            description:
              'Granular permission toggles (email.read_metadata, email.read_headers, whatsapp.forward_intake), token TTL expiry purge, and disconnect APIs.',
            badge: 'Vault',
            href: '/integrations',
            tags: ['permissions', 'status', 'revoke'],
          },
        ],
      },
    ],
  },
  {
    number: '05',
    id: 'platform-features',
    title: 'Platform Features',
    shortTitle: 'Features',
    description:
      'All 10 core SACHET capabilities spanning detection, redaction, advisory, correlation, and response.',
    icon: 'layers',
    groups: [
      {
        id: 'features-all',
        title: 'Core Capabilities (10)',
        description:
          'Production capabilities exposed across the SACHET dashboard, API, and browser extension.',
        items: [
          {
            id: 'feat-url-scanner',
            title: 'URL & Redirect Scanner',
            description: 'Inspects suspicious URLs, homoglyphs, shorteners, and redirect chains without executing untrusted content.',
            tags: ['url', 'redirect'],
          },
          {
            id: 'feat-phishing-comms',
            title: 'Phishing & Scam Message Shield',
            description: 'Detects banking, KYC, parcel-fee, and urgency manipulation across SMS, chat, and email payloads.',
            tags: ['phishing', 'scam'],
          },
          {
            id: 'feat-identity-guard',
            title: 'Identity & Impersonation Guard',
            description: 'Surfaces spoofed display names, Reply-To mismatches, and brand lookalike clues.',
            tags: ['identity', 'spoofing'],
          },
          {
            id: 'feat-media-lab',
            title: 'Synthetic Media Authenticity Lab',
            description: 'Asynchronous media inspection communicating confidence bands and single-model limitations clearly.',
            tags: ['media', 'deepfake'],
          },
          {
            id: 'feat-privacy-diff',
            title: 'Privacy & Redaction Diff Inspector',
            description: 'Highlights detected secrets/PII alongside safe redacted output prior to AI tool submission.',
            tags: ['privacy', 'diff'],
          },
          {
            id: 'feat-ai-advisor',
            title: 'AI Platform Policy Advisor',
            description: 'Compares AI platforms using cited policy freshness dates, retention terms, and opt-out controls.',
            tags: ['ai-advisor', 'policy'],
          },
          {
            id: 'feat-safe-recs',
            title: 'Safer Alternative Recommendations',
            description: 'Suggests verified official websites and privacy-conscious AI tools with redacted prompt handoff.',
            tags: ['recommendations'],
          },
          {
            id: 'feat-intel-lookup',
            title: 'Threat Intelligence Explorer',
            description: 'Searches indicators with explicit no-match != safe framing and pagination.',
            tags: ['threat-intel'],
          },
          {
            id: 'feat-cross-channel',
            title: 'Cross-Channel Correlation Engine',
            description: 'Identifies repeating masked indicators across channels with relationship confidence scores.',
            tags: ['correlation'],
          },
          {
            id: 'feat-incident-playbooks',
            title: 'Human-Approved Incident Playbooks',
            description: 'Guides containment, password rotation, and reporting steps with human sign-off gates.',
            tags: ['incidents', 'playbooks'],
          },
        ],
      },
    ],
  },
  {
    number: '06',
    id: 'security-privacy',
    title: 'Security & Privacy',
    shortTitle: 'Security',
    description:
      'All 10 architectural controls enforcing SACHET’s privacy-by-design and zero-trust guarantees.',
    icon: 'shield',
    groups: [
      {
        id: 'security-controls',
        title: 'Security Controls (10)',
        description:
          'Verified continuously via automated pytest security gates and CI/CD DevSecOps scanners.',
        items: [
          {
            id: 'sec-ssrf',
            title: 'SSRF & Redirect Isolation',
            description: 'Blocks loopback, RFC1918 private ranges, IPv6 link-local, and cloud metadata endpoints with follow_redirects=False.',
            tags: ['ssrf', 'network'],
          },
          {
            id: 'sec-upload',
            title: 'Isolated File Upload Validation',
            description: 'Enforces size limits, MIME verification, executable rejection, and ClamAV + YARA scanning in isolated storage.',
            tags: ['clamav', 'yara', 'upload'],
          },
          {
            id: 'sec-pre-llm',
            title: 'Mandatory Pre-LLM Redaction',
            description: 'Strips raw API keys, tokens, credentials, and PII via AG-05 before any external LLM gateway call.',
            tags: ['redaction', 'llm', 'pii'],
          },
          {
            id: 'sec-log-scrub',
            title: 'Zero-Secret Logs & Telemetry',
            description: 'Masks handles, emails, phones, and tokens across structured logs, error responses, and OpenTelemetry spans.',
            tags: ['opentelemetry', 'logs', 'privacy'],
          },
          {
            id: 'sec-rls',
            title: 'PostgreSQL Row-Level Security (RLS)',
            description: 'Enforces strict user-scoped tenant isolation across scans, history, reports, correlations, and vaults.',
            tags: ['rls', 'postgres', 'tenant'],
          },
          {
            id: 'sec-vault',
            title: 'Encrypted Credential Vault',
            description: 'Encrypts OAuth tokens using FIELD_ENCRYPTION_KEY (fail-closed in production) with TTL purge and revocation.',
            tags: ['encryption', 'vault', 'oauth'],
          },
          {
            id: 'sec-human-gate',
            title: 'Human-Approval Enforcement',
            description: 'Sensitive incident actions always require explicit user confirmation—zero automated account or payment actions.',
            tags: ['approval', 'incident'],
          },
          {
            id: 'sec-export-sanitize',
            title: 'Sanitized Exports',
            description: 'JSON, Markdown, and print exports pass through sanitizeForExport() to strip internal debug fields and secrets.',
            tags: ['export', 'sanitization'],
          },
          {
            id: 'sec-devsecops',
            title: 'CI/CD DevSecOps Pipeline',
            description: 'GitHub Actions security workflow integrates Gitleaks, Semgrep, Trivy, and optional OWASP ZAP baseline scans.',
            tags: ['gitleaks', 'semgrep', 'trivy', 'zap'],
          },
          {
            id: 'sec-ext-min',
            title: 'Least-Privilege Chrome Extension',
            description: 'Minimal activeTab + storage permissions, origin-allowlisted external messaging, and zero form/password listeners.',
            tags: ['extension', 'permissions'],
          },
        ],
      },
    ],
  },
  {
    number: '07',
    id: 'developer-resources',
    title: 'Developer Resources',
    shortTitle: 'Resources',
    description:
      'All 8 practical references for environment setup, evaluation benchmarks, Docker hardening, and release verification.',
    icon: 'code',
    groups: [
      {
        id: 'dev-resources-list',
        title: 'Guides & Tooling (8)',
        description:
          'Everything needed to run, benchmark, harden, and ship SACHET reliably.',
        items: [
          {
            id: 'res-swagger',
            title: 'OpenAPI / Swagger UI',
            description: 'Interactive FastAPI schema explorer mounted at /docs on the backend origin.',
            href: resolveBackendDocsUrl(),
            tags: ['openapi', 'swagger'],
          },
          {
            id: 'res-env',
            title: 'Environment Configuration (.env.example)',
            description: 'Complete list of required frontend, backend, encryption, OAuth, and webhook variables with zero committed secrets.',
            tags: ['env', 'config'],
          },
          {
            id: 'res-smoke',
            title: 'Full-Stack Smoke Harness',
            description: 'Run scripts/smoke-e2e.py offline or against a live --base-url to validate auth, RLS, scans, and telemetry.',
            codeSample: '.\\.venv\\Scripts\\python.exe scripts/smoke-e2e.py',
            tags: ['smoke', 'testing'],
          },
          {
            id: 'res-evals',
            title: 'Offline Evaluation Suite',
            description: 'Measure Precision, Recall, F1, FPR, FNR, Brier score, ECE, latency, and grounded-evidence % via evals/run_evals.py.',
            codeSample: '.\\.venv\\Scripts\\python.exe -m evals.run_evals',
            tags: ['evals', 'metrics', 'calibration'],
          },
          {
            id: 'res-calibration',
            title: 'Risk Weight Calibration',
            description: 'Bounded grid-search helper (evals/calibrate_weights.py) reviewing baseline vs. candidate weights for human sign-off.',
            tags: ['calibration', 'weights'],
          },
          {
            id: 'res-docker',
            title: 'Docker & Production Hardening',
            description: 'Non-root containers, pinned image tags, healthchecks, resource limits, TLS notes, and rollback steps in docker-compose.prod.yml.',
            tags: ['docker', 'deployment'],
          },
          {
            id: 'res-tokens',
            title: 'Design Token Architecture',
            description: 'Central :root CSS custom properties in src/styles/tokens.css enforced with zero hardcoded hex colors outside tokens.css.',
            tags: ['css', 'tokens', 'design-system'],
          },
          {
            id: 'res-checklist',
            title: 'Release Sign-Off Checklist',
            description: 'Go/No-Go checklist tracking frontend builds, pytest gates, MV3 extension audits, SecOps scans, and claims verification.',
            tags: ['release', 'checklist'],
          },
        ],
      },
    ],
  },
  {
    number: '08',
    id: 'troubleshooting-changelog',
    title: 'Troubleshooting & Changelog',
    shortTitle: 'Troubleshooting',
    description:
      'All 9 common troubleshooting checks, failure-mode guides, and platform release highlights.',
    icon: 'wrench',
    groups: [
      {
        id: 'troubleshooting-items',
        title: 'Common Issues & Release Notes (9)',
        description:
          'Fast fixes for local Windows dev, CORS, extension linking, OAuth, and build locks.',
        items: [
          {
            id: 'ts-cors',
            title: 'CORS Origin Blocked',
            description: 'Verify FastAPI CORS allows http://localhost:3000, http://127.0.0.1:3000, and your Chrome extension origin.',
            tags: ['cors', 'fastapi'],
          },
          {
            id: 'ts-401',
            title: '401 Unauthorized / Token Refresh',
            description: 'Check session expiration, clock skew, and refresh cookie/header alignment between Next.js and FastAPI.',
            tags: ['auth', '401', 'jwt'],
          },
          {
            id: 'ts-eperm',
            title: 'Windows .next\\trace EPERM Lock',
            description: 'Stop leftover node processes holding build traces before re-running next build.',
            codeSample: 'Stop-Process -Name node -Force -ErrorAction SilentlyContinue',
            tags: ['windows', 'nextjs', 'build'],
          },
          {
            id: 'ts-ext-ping',
            title: 'Extension Auto-Detect Not Found',
            description: 'Confirm NEXT_PUBLIC_CHROME_EXTENSION_ID matches the loaded unpacked/store ID and externally_connectable includes your origin.',
            tags: ['chrome', 'extension'],
          },
          {
            id: 'ts-oauth-unset',
            title: 'OAuth Connector Shows Setup Required',
            description: 'Set GMAIL_CLIENT_ID / OUTLOOK_CLIENT_ID or use the offline raw .eml/header scanner until credentials are configured.',
            tags: ['oauth', 'gmail', 'outlook'],
          },
          {
            id: 'ts-webhook-403',
            title: 'Webhook 403 Signature / Secret Mismatch',
            description: 'Double-check X-Telegram-Bot-Api-Secret-Token or WhatsApp X-Hub-Signature-256 against backend environment secrets.',
            tags: ['webhook', 'telegram', 'whatsapp'],
          },
          {
            id: 'ts-enc-key',
            title: 'Missing FIELD_ENCRYPTION_KEY in Production',
            description: 'The vault fails closed outside dev/test environments. Provide a valid encryption key via secret injection.',
            tags: ['vault', 'encryption'],
          },
          {
            id: 'ts-rate-limit',
            title: '429 Rate Limit / Budget Cap Degradation',
            description: 'When LLM quotas or cost caps trigger, SACHET degrades gracefully to partial_analysis with explicit unknowns.',
            tags: ['rate-limit', 'gateway', 'cost'],
          },
          {
            id: 'ts-changelog',
            title: 'Changelog & Benchmark Status',
            description: 'Tracks SACHET rebrand, 12-agent orchestration, Parts 1–3 connectors, Glass Folder pricing cards, and preliminary_synthetic eval status.',
            badge: 'Latest',
            tags: ['changelog', 'release', 'evals'],
          },
        ],
      },
    ],
  },
];

export const WORKFLOW_SUMMARY = {
  heading: 'How SACHET Works',
  chain: 'Submit -> Analyze -> Correlate -> Assess -> Recommend',
  steps: [
    {
      step: 1,
      stage: 'Submit',
      title: 'Consent-First Intake',
      description:
        'Accepts URLs, messages, emails, media, AI prompts, or shared connector payloads with explicit consent checks.',
    },
    {
      step: 2,
      stage: 'Analyze',
      title: 'Redact & Inspect in Parallel',
      description:
        'AG-05 scrubs secrets/PII before external LLMs, while specialized agents inspect domains, text, identity, and media.',
    },
    {
      step: 3,
      stage: 'Correlate',
      title: 'Link Cross-Channel Signals',
      description:
        'AG-08 connects repeating masked indicators across user-scoped channels with confidence scores—never auto-labeling campaigns.',
    },
    {
      step: 4,
      stage: 'Assess',
      title: 'Separate Risk, Confidence & Unknowns',
      description:
        'AG-09 computes composite risk using weighted evidence while keeping confidence bands and missing data explicit.',
    },
    {
      step: 5,
      stage: 'Recommend',
      title: 'Grounded Explanation & Safe Action',
      description:
        'AG-10 cites exact finding IDs, suggests safer alternatives, and hands off human-approved playbooks via AG-11.',
    },
  ] satisfies WorkflowStep[],
};

export const SECURITY_GUARDRAILS: SecurityGuardrail[] = [
  {
    id: 'gr-https',
    title: 'HTTPS Alone != Safe',
    principle: 'Transport encryption does not prove site legitimacy.',
    enforcement: 'Phishing pages over valid TLS are scored on domain, identity, content, and intel evidence.',
  },
  {
    id: 'gr-nomatch',
    title: 'No-Match != Safe',
    principle: 'Absence from a threat feed is not proof of safety.',
    enforcement: 'Fresh or unlisted indicators explicitly surface no-match status and elevated unknowns.',
  },
  {
    id: 'gr-email-auth',
    title: 'SPF / DKIM / DMARC = Evidence Only',
    principle: 'Passing email auth headers do not guarantee sender trustworthiness.',
    enforcement: 'Headers feed AG-02/AG-03 as evidence signals alongside impersonation and body checks.',
  },
  {
    id: 'gr-media',
    title: 'Never Single-Model Absolute Media Claims',
    principle: 'Media authenticity models carry uncertainty.',
    enforcement: 'AG-04 never declares media definitely real or fake from a single model result.',
  },
  {
    id: 'gr-ai-safe',
    title: 'Never Claim Any AI Platform Is 100% Safe',
    principle: 'Policies evolve and retain limitations.',
    enforcement: 'AG-06 always surfaces official policy dates, caveats, and data-retention tradeoffs.',
  },
  {
    id: 'gr-no-unverified-claims',
    title: 'No Unverified Accuracy Claims',
    principle: 'Metrics stay tied to actual benchmark status.',
    enforcement: 'Evaluation reports keep benchmark_status as preliminary_synthetic until representative thresholds are met.',
  },
];

export const DOCS_FOOTER_CALLOUT = {
  eyebrow: 'Need Help?',
  heading: 'Build Smarter. Integrate Securely. Stay Protected.',
  tagline: 'SACHET — Stay Aware. Stay Protected.',
  summary:
    'Explore the interactive Swagger specification, connect your channels in Integrations, or launch the workspace to run your first scan.',
  primaryCta: {
    label: 'Open Dashboard',
    href: '/dashboard',
  },
  secondaryCta: {
    label: 'Configure Integrations',
    href: '/integrations',
  },
};
