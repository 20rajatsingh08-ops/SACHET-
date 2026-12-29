# CyberGuard AI — Product Specification

> **Status:** Locked MVP Specification (Source of Truth)  
> **Decisions Lock:** [DECISIONS.md](./DECISIONS.md) (Hybrid Deployment · Free / Minimal-Cost Dev Tier)  
> **System Architecture:** [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)  
> **Git Workflow:** [WORKFLOW.md](./WORKFLOW.md)  
> **Design Tokens:** [`src/styles/tokens.css`](../src/styles/tokens.css)

---

## 1. Product Mission

CyberGuard AI helps individuals, analysts, and small security teams inspect suspicious links, messages, emails, files, media, and AI prompts **before** taking action — returning evidence-backed risk assessments, calibrated confidence levels, explicit unknowns, and safe manual recovery playbooks without collecting raw passwords or form values.

---

## 2. Five Core Modules

| # | Module | Primary Frontend Routes | Purpose |
| :--- | :--- | :--- | :--- |
| **1** | **Universal Check Anything & Scanners** | `/scan`, `/scans/website`, `/scans/message`, `/scans/email`, `/scans/media` | Routes suspicious artifacts across 8 modalities through intake, redaction, threat intel, risk synthesis, and explanation. |
| **2** | **AI Privacy Guardian** | `/privacy` | Side-by-side PII, email, phone, address, API key, and credential redaction workbench with safer prompt rewrites and copy/export guards. |
| **3** | **AI Platform Comparison & Advisor** | `/ai-advisor` | Compares official-style data retention, training opt-out, deletion, file-handling, and consumer vs. enterprise policies across AI tiers. |
| **4** | **Threat Intelligence & Evidence Reports** | `/threat-intel`, `/reports`, `/reports/[id]` | Searchable IOC lookup with provider freshness/quota badges and detailed reports separating Risk, Confidence, and Unknowns. |
| **5** | **Incident Response, History & Extension** | `/incidents`, `/history`, `/integrations`, `/settings` | Stepwise manual recovery playbooks, Recharts history analytics with single/bulk delete, Manifest V3 companion bridge, and retention/diagnostics controls. |

---

## 3. Seven-Step User Flow

1. **Discover & Preview (`/`)** — Visitor explores the CyberGuard AI hero, live trust gauge, embedded mock Check Anything bar, 8 capabilities, 3-step flow, 12-agent matrix, privacy/extension splits, analytics preview, and evidence strip.
2. **Authenticate (`/login`, `/register`)** — User signs in or creates an account (Supabase Auth / JWT Bearer + `HttpOnly`-friendly cookie in live mode; `localStorage` fallback when `NEXT_PUBLIC_USE_MOCK_API=true`).
3. **Onboard (`/onboarding`)** — New user chooses protection goals, privacy/redaction defaults, default modalities, and optional integration previews.
4. **Monitor Posture (`/dashboard`)** — Authenticated user lands in the persistent App Shell showing 4 KPI tiles, open Security Alerts Feed, Recent Scans (with separate Risk and Confidence badges), and Connected Integrations Strip.
5. **Submit Artifact (`/scan`, `/scans/*`, `/privacy`)** — User submits text, URL, or guarded file upload; sensitive tokens and query params are masked locally before preview or external analysis.
6. **Track Pipeline & Review Evidence (`/reports/[id]`, `/threat-intel`, `/ai-advisor`)** — User watches live 5-step / async (`polling` | `sse` | `websocket`) execution progress and inspects separated Risk, Confidence, Unknowns, Citations, Agent Trace, and secret-safe exports (JSON / Markdown / Print).
7. **Respond, Retain or Purge (`/incidents`, `/history`, `/integrations`, `/settings`)** — User launches manual recovery playbooks, reviews Recharts trends, configures Manifest V3 / feed connectors, sets retention windows, exports masked data, or deletes/purges records.

---

## 4. Universal "Check Anything" Modalities (8)

Defined in [`src/data/home.ts`](../src/data/home.ts) and [`src/data/scan.ts`](../src/data/scan.ts):

| Modality | Input Control | Client Constraints | Key Analysis Signals |
| :--- | :--- | :--- | :--- |
| **URL** | Text input + normalization preview | Query tokens redacted locally | Domain age/RDAP, homograph/lookalike swap, redirect chain, TLS caveat |
| **Email** | Sender/Reply-To/Subject/Body/Attachments | Optional `.eml`/`.msg`/`.txt` (10 MB) | SPF/DKIM/DMARC evidence, Reply-To mismatch, attachment risk tags, body masking |
| **SMS** | Channel selector + paste box | Text only (no E2EE interception) | Urgency cues, payment/OTP lures, shortened URLs, alphanumeric sender caveats |
| **Image** | Drag-and-drop `DropzoneCard` | PNG, JPG, WEBP · Max 15 MB | EXIF/metadata check, compression/noise cues, provenance (C2PA) status |
| **Audio** | Drag-and-drop `DropzoneCard` | MP3, WAV, OGG, M4A · Max 25 MB | Spectral cadence, vocoder smoothing cues, missing provenance notes |
| **Video** | Drag-and-drop `DropzoneCard` | MP4, WEBM, MOV · Max 50 MB | Keyframe flicker, lip-sync alignment, metadata stripping warnings |
| **Document** | Drag-and-drop `DropzoneCard` | PDF, DOCX, TXT, CSV, ZIP · Max 20 MB | Double extensions, macro-enabled types, binary unparsed-section flags |
| **AI Prompt** | Multi-line paste box | Secret/PII auto-masking | Prompt injection, instruction override, secret/API-key exfiltration cues |

---

## 5. Alternative Recommendation Flows

1. **Safer Website Alternative Flow (`/scans/website`):**
   - When a URL matches a lookalike or homograph impersonation target (e.g., `micros0ft-verify-auth.example` -> `microsoft.com`), CyberGuard displays a `SaferAlternativeCard` with the official domain guidance and instructs users to bookmark/navigate directly rather than clicking redirected links.
   - When an origin is private (`.internal` / `localhost`) or unverified, CyberGuard advises confirming through an approved internal directory rather than inventing a "safe" verdict.
2. **AI Platform Alternative & Safer Prompt Flow (`/ai-advisor` -> `/privacy`):**
   - Users filter platforms by **task** (`code`, `docs`, `support`, `research`) and **minimum data sensitivity** (`low`, `moderate`, `high`).
   - High-exposure or consumer-default tiers display a direct CTA to `/privacy` to redact PII, API keys, and credentials and generate a boundary-enforced safer prompt before sharing externally.

---

## 6. MVP vs. Post-MVP Boundaries

| Capability | MVP (Current Scope · Hybrid + Free Tier) | Post-MVP |
| :--- | :--- | :--- |
| **Frontend Shell & 19 Routes** | Complete Next.js App Router UI, CSS `:root` tokens, mock fallback toggle, validated `/api/v1/*` client | i18n, custom white-label enterprise themes via token overrides |
| **Auth & Tenancy** | Supabase Auth / JWT Bearer + `HttpOnly`-friendly cookie + middleware guard | Enterprise SAML/SSO, SCIM provisioning, multi-role approvals |
| **Scanning & Pipelines** | FastAPI `/api/v1/scans/*` + 5-step / 12-agent mock & live adapter contract + Polling/SSE/WS media stream | Dedicated GPU neural media cluster, live sandbox browser detonation |
| **Privacy Guardian** | Local-first regex & entity tag workbench + forced secret redaction in exports | Server-side Presidio NLP/NER microservice + custom org DLP regex packs |
| **Threat Intel & AI Advisor** | Cached IOC lookups with freshness/quota badges + reference policy snapshots | Automated policy-diff scraping, STIX/TAXII enterprise feed ingestion |
| **Browser Companion** | Minimal MV3 starter (`manifest.json`, `service-worker.ts`, `check-url` bridge) | Chrome Web Store release, managed enterprise extension policies |
| **Incident Response** | Manual recovery playbooks, status tracking, official external resource links | Optional user-approved SIEM/Slack bidirectional webhooks |

---

## 7. Non-Negotiable Trust & Safety Rules

Every UI surface, API response, and exported report **must** obey these rules:

1. **HTTPS != Safe:** Valid TLS encryption only protects transport; attackers routinely obtain free HTTPS certificates for phishing domains.
2. **No Match != Safe:** Zero hits in threat-intelligence feeds never proves a domain, URL, file, or IP is benign — newly launched or private infrastructure is frequently unlisted.
3. **SPF / DKIM / DMARC = Evidence Only:** Email authentication checks indicate sending-infrastructure alignment, **not** proof of trustworthiness or safe intent (compromised accounts can pass all three).
4. **No AI Platform Is 100% Safe:** Even zero-retention enterprise tiers can expose secrets through misconfigured logging, browser extensions, or human paste errors. Always redact before sharing.
5. **No Single-Model Media Verdict:** No image, audio, or video file may ever be declared definitely "real" or definitely "fake" from a single model. Scores are probabilistic evidence alongside provenance checks.
6. **Three Separate Verdict Dimensions:** Always display **Risk Classification**, **Confidence Level**, and **Explicit Unknowns / Unverified** separately — never collapse them into one opaque score.
7. **Manual-Action Guardrail:** CyberGuard AI never executes automatic account changes, password resets, or financial transactions.
8. **Zero Raw Secret Leakage:** API keys, Bearer/JWT tokens, passwords, and sensitive query parameters are masked in previews, exports (`sanitizeForExport()`), and logs (`error.tsx` logs name/digest only).

---

## 8. Design-System & Component Consistency

- Visual styling uses CSS `:root` variables in [`src/styles/tokens.css`](../src/styles/tokens.css) only — zero hardcoded hex colors in components or specification docs.
- All primitives (`Button`, `Card`, `Badge`, `Chip`, `Input`, `Textarea`, `Toggle`, `DropzoneCard`, `ErrorBanner`, `ConfirmDeleteModal`, `ExportMenu`) remain modular and exported via barrel `index.ts` files.
