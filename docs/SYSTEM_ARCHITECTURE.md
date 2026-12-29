# CyberGuard AI — System Architecture

> **Status:** Locked Hybrid Modular Monolith + Worker Architecture  
> **Decisions Lock:** [DECISIONS.md](./DECISIONS.md)  
> **Product Spec:** [PRODUCT_SPEC.md](./PRODUCT_SPEC.md)  
> **Git Workflow:** [WORKFLOW.md](./WORKFLOW.md)  
> **Frontend API Client:** [`src/lib/api/`](../src/lib/api/index.ts)  
> **Design Tokens:** [`src/styles/tokens.css`](../src/styles/tokens.css)

---

## 1. High-Level Hybrid Architecture

CyberGuard AI uses a **Hybrid modular monolith + isolated background worker** architecture aligned with the Free/minimal-cost development tier:

```mermaid
flowchart TD
    Browser["Next.js App Router UI (src/app/) + CSS :root Tokens"]
    Ext["Chrome Extension MV3 (cyberguard-extension/)"]
    Guard["Client Redaction Guard (src/lib/redaction-guard.ts)"]
    API["FastAPI Modular Monolith (/api/v1/*)"]
    Auth["Supabase Auth (JWT / HttpOnly Cookie)"]
    Redis["Redis (Cache, Rate Limits, Broker, Pub/Sub)"]
    Celery["Celery Isolated Workers + LangGraph Orchestrator"]
    PG["PostgreSQL + pgvector (19 Tables, RLS)"]
    S3["S3-Compatible Object Storage (Short TTL)"]
    Intel["External Threat Feeds (Cached, Quota-Aware)"]

    Browser --> Guard
    Guard -->|"HTTPS + Bearer / Cookie"| API
    Ext -->|"POST /api/v1/extension/check-url"| API
    Browser -->|"Auth / Refresh"| Auth
    API -->|"Verify JWT / Workspace"| Auth
    API --> PG
    API --> Redis
    API -->|"Ephemeral Signed Upload"| S3
    API -->|"Enqueue Async taskId"| Celery
    Redis --> Celery
    Celery --> S3
    Celery --> Intel
    Celery --> PG
    Celery -->|"Progress Events (SSE / WS / Poll)"| Redis
```

---

## 2. Service & Storage Boundaries

| Layer | Technology | Responsibilities & Strict Boundaries |
| :--- | :--- | :--- |
| **Web Frontend** | Next.js (App Router) + TypeScript + Tailwind CSS v4 | Renders 19 routes, enforces CSP/security headers ([`next.config.ts`](../next.config.ts)), middleware protection ([`src/middleware.ts`](../src/middleware.ts)), client pre-redaction, runtime response validation, and `NEXT_PUBLIC_USE_MOCK_API` fallback. |
| **API Layer** | FastAPI (Python modular monolith) | Exposes `/api/v1/*`, validates JWT/cookie auth, enforces CORS (`credentials: "include"`), rate limits via Redis, performs sync intake & quick checks, and enqueues heavy tasks to Celery. |
| **Agent Orchestrator** | LangGraph | Runs the deterministic 5-step pipeline (`URL/Input Intake` -> `Privacy/Redaction` -> `Threat Intel` -> `Risk Engine` -> `Explanation`) and optional 12-agent consensus fan-out with explicit `skipped` / `unknown` / `error` transitions. |
| **Background Workers** | Celery (isolated containers / local dev workers) | Executes long-running media frame/audio sampling, redirect tracing, Presidio NLP redaction, and threat-feed enrichment off the API request thread. |
| **Broker & Cache** | Redis | Celery task broker, normalized URL/hash IOC response cache (minimizing free-tier API costs), per-user rate limiting, and SSE/WebSocket progress pub/sub. |
| **Primary Database** | PostgreSQL + `pgvector` | Source of truth for all 19 relational tables below plus vector embeddings for phishing-template similarity, prompt-injection patterns, and policy snippet retrieval. |
| **Object Storage** | S3-compatible bucket (e.g., Supabase Storage / MinIO / R2) | Stores only temporary uploaded media/documents under strict short-TTL lifecycle expiration; raw files are deleted after worker completion or user cancel. |
| **Browser Companion** | Manifest V3 (`cyberguard-extension/`) | Minimal permissions (`activeTab`, `storage`, `declarativeNetRequest`). Masks sensitive query params before calling `POST /api/v1/extension/check-url`; zero password or form-value harvesting. |

---

## 3. Existing Next.js Frontend Contract (`/api/v1/*`)

The frontend already implements typed contracts ([`src/lib/api/contracts.ts`](../src/lib/api/contracts.ts)), zero-dependency runtime validators ([`src/lib/api/validators.ts`](../src/lib/api/validators.ts)), and a resilient client ([`src/lib/api/client.ts`](../src/lib/api/client.ts)) with `401` single-refresh interception, timeout, `AbortSignal`, exponential backoff, and env-gated mock fallback ([`src/lib/env.ts`](../src/lib/env.ts)).

| Endpoint | Method(s) | Frontend Consumer | Validator / Notes |
| :--- | :--- | :--- | :--- |
| `/api/v1/dashboard` | `GET` | `DashboardView` | `validateDashboardResponse` |
| `/api/v1/scans/*` | `POST` | `ScanWorkbench`, `Website`, `Message`, `Email`, `Media` | `validateScanResponse`; media returns `{ taskId, statusUrl, streamUrl }` |
| `/api/v1/scans/media/{taskId}` | `GET`, `POST /cancel` | [`media-job-client.ts`](../src/lib/streams/media-job-client.ts) | Polling / SSE / WebSocket with `sessionStorage` resume & `120 s` max window |
| `/api/v1/privacy/check` | `POST` | `PrivacyWorkbench` | `validatePrivacyCheckResponse`; secrets always masked in exports |
| `/api/v1/ai-advisor/*` | `GET` | `AiAdvisorView` | `validateAiAdvisorResponse` |
| `/api/v1/threat-intel` | `GET` | `ThreatIntelView` | Cached IOC lookup + provider freshness/quota metadata |
| `/api/v1/incidents` / `/{id}` | `GET`, `POST`, `PATCH` | `IncidentsView`, `IncidentDetailDrawer` | `validateIncidentsResponse`; manual playbooks only |
| `/api/v1/reports/{id}` | `GET`, `DELETE` | `ReportDetailView` | `validateReportDetailResponse`; 404 & retry handling |
| `/api/v1/history` / `/{id}` | `GET`, `DELETE` | `HistoryView`, `DataRetentionTab` | `validateHistoryResponse`; single, `allSettled` bulk, and full purge |
| `/api/v1/extension/settings` | `GET`, `PATCH` | [`extension.ts`](../src/lib/api/extension.ts), `IntegrationsView` | `validateExtensionConfigResponse` |
| `/api/v1/extension/check-url` | `POST` | `ExtensionSyncCard`, `service-worker.ts` | Query params masked before transmission |

**Environment Toggle:**
- `NEXT_PUBLIC_USE_MOCK_API=true` -> returns validated local mock fixtures (allowed for local dev/preview).
- `NEXT_PUBLIC_USE_MOCK_API=false` (default when `NODE_ENV=production`) -> enforces required `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` via `validateLiveEnv()`.

---

## 4. PostgreSQL Schema Blueprint (19 Tables)

All tenant-owned tables carry `workspace_id` and `created_at` (UTC `timestamptz`). Sensitive raw payloads are **never** stored in plaintext columns.

| # | Table | Primary Key | Scope / RLS Key | Retention Rule | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `users` | `id (uuid)` | `id = auth.uid()` | Account lifetime | Mirrors Supabase Auth user profile, display name, role metadata. |
| **2** | `workspaces` | `id (uuid)` | Member check | Account lifetime | Tenant boundary for individual or team security workspaces. |
| **3** | `workspace_members` | `(workspace_id, user_id)` | `user_id = auth.uid()` | Account lifetime | Role-based access (`owner`, `admin`, `analyst`, `viewer`). |
| **4** | `onboarding_preferences` | `user_id (uuid)` | `user_id = auth.uid()` | Account lifetime | Protection goals, default modalities, privacy toggles, completion timestamp. |
| **5** | `sessions` | `id (uuid)` | `user_id = auth.uid()` | Short TTL (7–30 d) | Optional server-tracked session metadata / revoked refresh JTI list. |
| **6** | `scans` | `id (uuid)` | `workspace_id` | 0–90 d (user setting) | Scan intake record: modality, masked target preview, status, timestamps. |
| **7** | `scan_jobs` | `task_id (text)` | `workspace_id` | 7 d operational | Async Celery job state (`queued`/`running`/`complete`/`failed`/`canceled`/`unknown`), transport, progress %. |
| **8** | `agent_executions` | `id (uuid)` | `workspace_id` | Matches `scans` | Per-agent trace rows (`complete`/`skipped`/`unknown`/`error`), latency ms, sanitized finding. |
| **9** | `reports` | `id (uuid)` | `workspace_id` | 0–90 d (user setting) | Separated `risk_level`, `confidence_percent`, `confidence_band`, `trust_status`, executive summary, unknowns, limitations. |
| **10** | `report_evidence` | `id (uuid)` | `workspace_id` | Cascade on `reports` | Individual citation markers, severity, source reliability, timestamp, optional `pgvector` embedding. |
| **11** | `privacy_redaction_events` | `id (uuid)` | `workspace_id` | 30 d counts only | Entity counts by category (`pii`, `api_key`, `credential`) — zero raw secret values. |
| **12** | `threat_indicators` | `id (uuid)` | Global read / admin write | TTL by freshness | Normalized IOC records (`domain`, `url`, `hash`, `ip`), classification, reliability, optional `pgvector` embedding. |
| **13** | `threat_feed_providers` | `id (text)` | Global read / admin write | Live status | Provider health (`fresh`, `stale`, `quota_limited`), `last_synced_at`, quota window state. |
| **14** | `ai_platform_policies` | `id (text)` | Global read / admin write | Versioned | Structured retention, training opt-out, deletion, file-handling, tier comparison, source date, limitations. |
| **15** | `incidents` | `id (uuid)` | `workspace_id` | User-managed | Security incident records linked to optional `report_id`, severity, status (`open`/`triaging`/`contained`/`resolved`). |
| **16** | `incident_playbook_steps` | `id (uuid)` | `workspace_id` | Cascade on `incidents` | Manual recovery checklist steps (`todo`/`done`/`blocked`), official resource URLs, completion timestamps. |
| **17** | `integrations` | `id (uuid)` | `workspace_id` | Account lifetime | Connector connection state, declared scopes, explicit `consent_enabled`, last sync time. |
| **18** | `extension_settings` | `workspace_id (uuid)` | `workspace_id` | Account lifetime | Manifest V3 bridge config (`block_lookalikes`, `warn_downloads`, `local_pre_screening`, `auto_url_check`, `history_sync`, heartbeat). |
| **19** | `audit_logs` | `id (uuid)` | `workspace_id` (append-only) | 90 d (redacted) | Immutable metadata trail for login, export, delete, purge, and consent toggle events (never raw prompts/secrets). |

---

## 5. Row-Level Security (RLS) & Tenant Scoping

- **Default Deny:** Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on all tenant-scoped tables.
- **Workspace Policy Pattern:** Authenticated API requests execute with the caller's workspace context; queries match `EXISTS (SELECT 1 FROM workspace_members m WHERE m.workspace_id = <table>.workspace_id AND m.user_id = auth.uid())`.
- **Global Reference Tables:** `threat_indicators`, `threat_feed_providers`, and `ai_platform_policies` are read-only for authenticated users and writable only by the scheduled ingestion worker role.
- **Append-Only Audit Trail:** `audit_logs` allows `INSERT` by API/worker roles and `SELECT` scoped to workspace admins; `UPDATE`/`DELETE` are revoked.
- **Worker Least Privilege:** Celery workers receive short-lived signed S3 URLs and scoped DB credentials; raw file bytes are never passed inside Redis task payloads.

---

## 6. Retention, Deletion & Secret-Safety Controls

1. **Pre-Flight Secret Masking:** [`src/lib/redaction-guard.ts`](../src/lib/redaction-guard.ts) masks API keys, Bearer/JWT tokens, passwords, emails, phones, cards, and URL query tokens before preview display, history persistence, or export.
2. **Central Export Sanitizer:** All JSON downloads, Markdown downloads, and clipboard copies route through `sanitizeForExport()` inside [`ExportMenu.tsx`](../src/components/system/ExportMenu.tsx) and [`CopyTriggerButton.tsx`](../src/components/privacy/CopyTriggerButton.tsx).
3. **Cascading Deletion & Cache Purge:**
   - Single report delete (`DELETE /api/v1/reports/{id}`) cascades `report_evidence`, records deleted ID in client cleanup helper ([`src/lib/storage-cleanup.ts`](../src/lib/storage-cleanup.ts)), and redirects to `/history`.
   - Bulk delete uses `Promise.allSettled` and surfaces partial failures cleanly without dropping unconfirmed items.
   - Full purge (`DELETE /api/v1/history`) removes workspace scan/report rows within the retention boundary, triggers S3 object cleanup, clears active `sessionStorage` media jobs, and writes a redacted `audit_logs` entry.
4. **No Unsafe HTML / Secret Logging:** Confirmed `0` occurrences of `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, or `eval(`; error boundary ([`src/app/error.tsx`](../src/app/error.tsx)) logs only `error.name` and `error.digest`.

---

## 7. Theme & Component Modularity Notes

- Every UI color, surface tier, severity tone, chart series, radius, shadow, and z-index layer lives strictly as CSS `:root` variables in [`src/styles/tokens.css`](../src/styles/tokens.css) (bridged to Tailwind v4 via `@theme inline` in [`src/app/globals.css`](../src/app/globals.css)).
- Zero hardcoded hex colors appear in any component, utility, or documentation file outside `src/styles/tokens.css`.
- All 30 barrel `index.ts` files preserve strict separation between UI primitives (`src/components/ui/`), layout shells (`src/components/layout/`), feature views (`src/components/<domain>/`), API/stream clients (`src/lib/`), and typed datasets (`src/data/`).
