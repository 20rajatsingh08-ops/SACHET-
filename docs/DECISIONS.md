# CyberGuard AI — Architectural & Budget Decisions (Section 19 Lock)

> **Status:** Locked for MVP & Production Wiring  
> **Companion Workflow:** [WORKFLOW.md](./WORKFLOW.md)  
> **UI Token Source of Truth:** [`src/styles/tokens.css`](../src/styles/tokens.css)  
> **Environment Template:** [`.env.example`](../.env.example)

This document locks the two foundational decisions governing hosting, AI model routing, storage, security boundaries, and API quotas across the Next.js frontend, FastAPI backend, agent workers, and Manifest V3 extension.

---

## 1. Deployment Architecture Lock — **Hybrid**

**Locked Choice:** **Hybrid Architecture**  
Cloud-hosted API, database, and authentication paired with **local or isolated worker processing** wherever practical (e.g., PII/secret pre-redaction in-browser, lightweight local media metadata checks, and containerized worker queues for heavier forensic tasks).

### Trade-Off Comparison

| Dimension | **Hybrid (Locked)** | Cloud-Only | Local-First |
| :--- | :--- | :--- | :--- |
| **Privacy & Secret Safety** | Strong — raw secrets/PII are masked locally via `src/lib/redaction-guard.ts` before network calls; heavy files stay isolated in short-lived workers. | Lower — raw artifacts traverse and temporarily rest on third-party cloud infrastructure. | Highest — data stays on-device by default. |
| **Multi-Device Sync & Auth** | Built-in via cloud Supabase Auth / JWT & Postgres history (masked previews only). | Built-in across devices. | Difficult without adding a separate sync backend. |
| **Model & GPU Flexibility** | High — cheap/local heuristics run free; cloud LLMs handle synthesis only when justified. | High, but cost scales linearly with every request. | Constrained by each user's local CPU/GPU/RAM. |
| **Operational Complexity** | Moderate — requires explicit CORS, `HttpOnly` cookie compatibility, and async `taskId` job transport (Polling / SSE / WebSocket). | Lowest single-plane ops, highest vendor lock-in. | High client packaging/distribution burden. |
| **Offline / Degraded Resilience** | Graceful — frontend shows explicit `unknown / unverified` states and local mock fallback (`NEXT_PUBLIC_USE_MOCK_API=true`). | Fragile when API is unreachable. | Strong offline, weak live threat-intel freshness. |

### Resulting Architectural Rules
1. **Frontend (Next.js App Router):** Deployed statically / SSR with security headers in [`next.config.ts`](../next.config.ts) and zero raw secret rendering.
2. **Backend API & DB (FastAPI + Supabase Postgres):** Owns `/api/v1/*` contracts, auth verification, masked history persistence, and async task orchestration (`taskId` + `statusUrl` + `streamUrl`).
3. **Workers (Local / Isolated):** Heavy media frame/audio sampling and optional Presidio/redaction workers run isolated from the web request loop using the Polling, SSE, and WebSocket adapters in [`src/lib/streams/media-job-client.ts`](../src/lib/streams/media-job-client.ts).
4. **Browser Companion (Manifest V3):** Minimal permissions only (`activeTab`, `storage`, `declarativeNetRequest`) in [`cyberguard-extension/README.md`](../cyberguard-extension/README.md) — never collects passwords or form input values.

---

## 2. Budget Tier Lock — **Free / Minimal-Cost Development**

**Locked Choice:** **Free / Minimal-Cost Tier (MVP)**  
No paid-tier SaaS assumption is permitted for MVP development or demo operation. Every integration must degrade gracefully on quota limits or missing keys and report explicit `unknown` / `stale` / `quota_limited` statuses rather than failing silently or claiming safety.

### Mapping to Hosting, Model Routing, Storage & Quotas

| Area | Free / Minimal-Cost Rule | Operational Guardrail |
| :--- | :--- | :--- |
| **Hosting** | Next.js on free-tier edge/preview hosting (or local `next dev`); FastAPI + worker containers runnable locally via Docker Compose or free-tier micro-instances. | `NEXT_PUBLIC_USE_MOCK_API` defaults to `false` in production and `true` for local UI fallback. |
| **AI Model Routing** | **Tiered routing:** (1) deterministic regex/heuristics & URL checks first (zero cost); (2) local/open-weight or free-tier small models for triage; (3) low-cost cloud LLM synthesis only for escalated/uncertain findings. | Never call an expensive model before running local Intake + Redaction (`Presidio` / `redaction-guard.ts`). |
| **Storage & Retention** | Strict zero-retention for raw uploads and prompts. Only masked previews and structured metadata persist (default 30-day window, user-purgeable via `/settings`). | Binary media files are validated client-side (Image 15 MB, Audio 25 MB, Video 50 MB, Document 20 MB) before any upload. |
| **Threat-Intel Quotas** | Aggressive response caching by normalized URL/hash/domain + TTL freshness labels. | When a provider hits quota (e.g., VirusTotal free rate limit) or goes stale, surface explicit `quota_limited` / `stale` badges and keep the **"No match != safe"** rule visible. |
| **Async Job Costs** | Bounded retries with exponential backoff and finite max poll durations (`120 s`). | Cancelable jobs (`POST /cancel`) and `unknown` terminal states prevent runaway polling loops or zombie worker compute. |

---

## 3. UI & Design-System Consistency Rule

- All colors, surfaces, borders, severity indicators, chart series, radii, shadows, and z-index layers are defined exclusively as CSS `:root` variables inside [`src/styles/tokens.css`](../src/styles/tokens.css).
- Component files, specs, and docs must reference semantic token names (for example `--bg-base`, `--cyan-400`, `--purple-500`, `--danger-500`, `--severity-critical-bg`, `--chart-series-1`) — **zero hardcoded hex overrides** in feature components or specification docs.
- Keep all buttons, cards, badges, inputs, dropzones, steppers, charts, modals, and banners as small, reusable modular components exported via barrel `index.ts` files.
- Never collapse **Risk Classification**, **Confidence Level**, and **Unknown / Unverified** states into a single opaque score.

---

## 4. Revision Triggers (When to Revisit)

Revisit these locked choices only when one of the following occurs:
- Sustained daily scan volume exceeds free-tier API/DB quotas after caching.
- Enterprise customers require dedicated single-tenant VPC hosting, SSO/SAML, or guaranteed SLAs.
- Neural media forensics requires persistent GPU autoscaling beyond isolated dev workers.
