# CyberGuard AI — `/api/v1/*` API Contracts

> **Status:** Locked Frontend–Backend Contract (Pre-Build Step 3)  
> **Frontend Implementation:** [`src/lib/api/contracts.ts`](../src/lib/api/contracts.ts) · [`src/lib/api/validators.ts`](../src/lib/api/validators.ts) · [`src/lib/api/client.ts`](../src/lib/api/client.ts) · [`src/lib/api/extension.ts`](../src/lib/api/extension.ts)  
> **Media Streaming Client:** [`src/lib/streams/media-job-client.ts`](../src/lib/streams/media-job-client.ts)

All JSON field names below match the existing TypeScript interfaces and zero-dependency runtime validators in `src/lib/api/` verbatim.

---

## 1. Global Conventions

- **Base URL:** `NEXT_PUBLIC_API_BASE_URL` (e.g., `http://localhost:8000/api/v1` locally).
- **Mock Fallback:** `NEXT_PUBLIC_USE_MOCK_API=true` (dev/preview only; defaults to `false` in production).
- **Auth Headers & Cookies:**
  - `credentials: "include"` on all browser requests (`HttpOnly; SameSite=Lax; Secure` in production).
  - `Authorization: Bearer <access_token>` attached when an in-memory/adapter token is present.
  - On `401`, the frontend performs **one** token refresh and retries **once**; if still unauthorized, clears session and redirects to `/login?reason=session_expired`.
- **Idempotency:**
  - Mutating scan/incident creation requests should accept an optional `Idempotency-Key` header (UUID) cached in Redis (`24 h` TTL) to avoid duplicate free-tier worker jobs on retry.
- **Rate-Limit & Quota Headers:**
  - `X-Request-Id`: echoed trace ID
  - `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
  - `Retry-After` on `429` responses (honored by bounded exponential backoff)
- **Standard Error Shape (`ApiErrorShape`):**
  ```json
  {
    "code": "NETWORK_ERROR | TIMEOUT | ABORTED | HTTP_ERROR | VALIDATION_ERROR | UNAUTHORIZED | RATE_LIMITED | UNKNOWN",
    "message": "Secret-safe human-readable message",
    "status": 429,
    "retryable": true,
    "details": "Optional masked diagnostic string"
  }
  ```

---

## 2. Endpoint Contracts

### 2.1 Auth (`/api/v1/auth/*`)

Handled directly via Supabase Auth REST in [`src/lib/auth/session.ts`](../src/lib/auth/session.ts) or mirrored by FastAPI auth proxy endpoints:
- `POST /api/v1/auth/login` — email + password -> sets `HttpOnly` session cookie / returns `{ user, accessToken, refreshToken, expiresAt }`.
- `POST /api/v1/auth/register` — name, email, password, optional organization -> new account flagged `onboardingComplete: false`.
- `POST /api/v1/auth/refresh` — rotates access token using refresh token / cookie.
- `POST /api/v1/auth/logout` — revokes active token and clears cookie.

### 2.2 Dashboard (`GET /api/v1/dashboard`)

Validated by `validateDashboardResponse`:
```json
{
  "securityScore": 94,
  "kpis": [{ "id": "security-score", "label": "Overall Security Score", "value": "94 / 100", "delta": "+3.2%", "trend": "up", "accent": "cyan", "sparkline": [78, 82, 85] }],
  "alerts": [{ "id": "alt-101", "title": "...", "summary": "...", "severity": "critical", "source": "url", "status": "open", "timestamp": "4 min ago", "confidence": 96, "recommendedAction": "..." }],
  "integrations": [{ "id": "chrome-mv3", "name": "Chrome Extension", "category": "browser", "state": "connected", "description": "...", "lastSyncedAt": "2 min ago" }],
  "generatedAt": "2026-12-27T16:12:00.000Z"
}
```

### 2.3 Scans (`POST /api/v1/scans/*`)

- **Sync / Fast Scanners** (`POST /api/v1/scans/website`, `/message`, `/email`, `/prompt`):
  Validated by `validateScanResponse` — **must** include `taskId`, `scanner`, `riskLevel`, `trustStatus`, `unknowns[]`, and `limitations[]`.
- **Async Media Scanner** (`POST /api/v1/scans/media`, `multipart/form-data`):
  - Fields: `file`, `media_kind` (`image | audio | video | document`), `transport` (`polling | sse | websocket`).
  - Client guards enforced first: Image `15 MB`, Audio `25 MB`, Video `50 MB`, Document `20 MB`.
  - Response (`202 Accepted`):
    ```json
    {
      "taskId": "med_9a2f1c",
      "statusUrl": "/api/v1/scans/media/med_9a2f1c",
      "streamUrl": "/api/v1/scans/media/med_9a2f1c/stream?transport=sse"
    }
    ```

#### Async Media Job Lifecycle & Transport Events

| Transport | Mechanism | Events / Behavior | Reconnect & Fallback |
| :--- | :--- | :--- | :--- |
| **Polling** | `GET {statusUrl}` every `1,500 ms` | Returns `{ taskId, state, stage, progress, message, result? }` | Exponential backoff on transient errors (max 3); `120 s` max timeout -> terminal `unknown` state. |
| **SSE** | `EventSource({streamUrl})` (`withCredentials: true`) | Named events: `metadata`, `frame_sampling`, `audio_analysis`, `complete`, `error` | Auto-reconnect (max 3, backoff); falls back gracefully to **Polling** (`degraded: true`). |
| **WebSocket** | `ws(s)://...` | JSON frames + client `{ "type": "ping" }` heartbeat every `15 s` (`pong` ignored) | Exponential reconnect (max 3); falls back gracefully to **Polling** (`degraded: true`). |
| **Cancel** | `POST {statusUrl}/cancel` | Transitions job to `canceled`, stops worker, deletes temp S3 upload | Best-effort remote cancel; clears `sessionStorage` resume record immediately. |

### 2.4 Privacy Guardian (`POST /api/v1/privacy/check`)

Validated by `validatePrivacyCheckResponse`:
- Request: `{ "content": "string", "redactCategories": ["email", "phone", "address", "api_key", "credential"] }`
- Response: `{ "sanitizedText": "...", "entityCount": 3, "categoriesFound": ["api_key", "email"], "zeroRetentionConfirmed": true, "unknownSections": [] }`
- **Rule:** API keys, bearer/JWT tokens, and passwords remain forcibly redacted in exportable responses.

### 2.5 AI Advisor (`GET /api/v1/ai-advisor/*`)

Validated by `validateAiAdvisorResponse`:
- Response: `{ "platforms": [{ "id": "...", "name": "...", "overallRating": "pass | warn | block", "sourceDate": "..." }], "disclaimer": "No AI platform is 100% safe for unredacted secrets." }`

### 2.6 Incidents (`GET / POST /api/v1/incidents`, `GET / PATCH /api/v1/incidents/{id}`)

Validated by `validateIncidentsResponse`:
- `GET /api/v1/incidents` -> `{ "items": IncidentRecord[], "total": number }`
- `POST /api/v1/incidents` -> creates manual incident + playbook checklist (secrets masked prior to persistence).
- `GET /api/v1/incidents/{id}` -> single `IncidentRecord` with `playbook[]` and linked `reportId`.
- `PATCH /api/v1/incidents/{id}` -> updates `status` (`open | triaging | contained | resolved`) or playbook step status (`todo | done | blocked`).

### 2.7 Reports (`GET / DELETE /api/v1/reports/{id}`)

Validated by `validateReportDetailResponse`:
- `GET /api/v1/reports/{id}` -> returns `ReportDetailResponse` (`id`, `title`, `scanner`, `targetPreview`, `riskLevel`, `confidencePercent`, `confidenceBand`, `trustStatus`, `createdAt`, `executiveSummary`, `evidence[]`, `unknowns[]`, `limitations[]`, `recommendations[]`, `agentTrace[]`). Returns `404` when absent/deleted.
- `DELETE /api/v1/reports/{id}` -> cascades `report_evidence`, returns `{ "deleted": true }`.

### 2.8 History (`GET / DELETE /api/v1/history`, `DELETE /api/v1/history/{id}`)

Validated by `validateHistoryResponse`:
- `GET /api/v1/history` -> `{ "items": HistoryRecord[], "total": number, "retentionPolicy": "string" }`
- `DELETE /api/v1/history/{id}` -> single delete (bulk deletes issue parallel calls via `Promise.allSettled` and surface partial failures).
- `DELETE /api/v1/history` -> full workspace purge + ephemeral S3 cleanup + audit log entry.

### 2.9 Extension Bridge (`GET / PATCH /api/v1/extension/settings`, `POST /api/v1/extension/check-url`)

Validated by `validateExtensionConfigResponse`:
- `GET /api/v1/extension/settings`:
  ```json
  {
    "installed": true,
    "manifestVersion": "V3",
    "version": "2.4.1",
    "lastHeartbeat": "2 min ago",
    "permissions": ["activeTab", "storage"],
    "blockedToday": 14,
    "settings": { "blockLookalikes": true, "warnDownloads": true, "localPreScreening": true }
  }
  ```
- `PATCH /api/v1/extension/settings` -> partial update of `installed` or `settings` toggles.
- `POST /api/v1/extension/check-url` -> `{ "url": "<query-redacted>", "source": "manual-test | navigation" }` returning `{ "normalizedUrl", "riskLevel", "confidencePercent", "trustStatus", "verdict", "checkedAt" }`.

### 2.6 Recommendations (`/api/v1/recommendations/*`)

- `POST /api/v1/recommendations/websites` -> `{ "url", "page_title?", "claimed_brand?", "risk_level?", "suspicious_indicators?" }` returning `{ "result": RecommendationResult, "summary": WebsiteComparisonSummary }` (explicitly enforcing `https_alone_is_not_proof: true` and verified official domains).
- `POST /api/v1/recommendations/ai-tools` -> `{ "selected_platform", "selected_tier?", "task_summary", "data_sensitivity", "prompt_text?" }` returning `{ "bundle": AiAlternativeBundle, "comparisonSnapshot": { "user_id", "sensitivity_level", "selected_policy_ids", ... } }` (persisted RLS-scoped to `ai_platform_comparisons` with Agent 5 `RedactedPromptHandoff`).

---

## 3. Common Error Codes

| HTTP Status | `code` | `retryable` | Frontend Handling |
| :--- | :--- | :--- | :--- |
| `401` | `UNAUTHORIZED` | `false` | One refresh attempt -> retry once -> `/login?reason=session_expired` |
| `403` | `UNAUTHORIZED` | `false` | Show permission error banner (no retry loop) |
| `404` | `HTTP_ERROR` | `false` | Render clean 404 / empty-state card (e.g., `/reports/[id]`) |
| `429` | `RATE_LIMITED` | `true` | Honor `Retry-After` / exponential backoff + quota badge |
| `5xx` | `HTTP_ERROR` | `true` | Bounded retry (up to 2) + `ErrorBanner` with manual `RetryButton` |
| Timeout / Network | `TIMEOUT` / `NETWORK_ERROR` | `true` | Bounded retry + explicit degraded/`unknown` state |
| Bad Schema | `VALIDATION_ERROR` | `false` | Fail loudly via runtime validator; never render corrupt payloads |
