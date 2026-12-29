# CyberGuard AI — Documentation Index & Pre-Build Audit

> **Branch:** `docs/source-of-truth`  
> **UI Token Source of Truth:** [`src/styles/tokens.css`](../src/styles/tokens.css)  
> **Extension Companion:** [`cyberguard-extension/README.md`](../cyberguard-extension/README.md)

This index links all locked pre-build specifications and tracks cross-document consistency prior to opening the first backend pull request (`feat/backend-core`).

---

## 1. Source-of-Truth Documents

| Document | Scope |
| :--- | :--- |
| [DECISIONS.md](./DECISIONS.md) | Locked **Hybrid** deployment architecture + **Free / minimal-cost** development tier rules. |
| [WORKFLOW.md](./WORKFLOW.md) | Canonical branch names, `git worktree` commands, port allocation, and merge checklist. |
| [PRODUCT_SPEC.md](./PRODUCT_SPEC.md) | 5 core modules, 7-step user flow, 8 modalities, alternative flows, MVP vs. post-MVP, and 5 core safety rules. |
| [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) | Hybrid modular monolith + worker topology, 19 PostgreSQL (`pgvector`) tables, RLS, retention, and frontend contract mapping. |
| [AGENT_SPECIFICATIONS.md](./AGENT_SPECIFICATIONS.md) | All 12 agents (`AG-01`–`AG-12`), shared Pydantic/JSON schemas, experimental risk formula, and LangGraph workflows. |
| [API_CONTRACTS.md](./API_CONTRACTS.md) | `/api/v1/*` request/response contracts, auth/cookie rules, error codes, quotas, idempotency, and async media transport events. |
| [SECURITY_REQUIREMENTS.md](./SECURITY_REQUIREMENTS.md) | 15 security & privacy principles, CI/CD gates (`Gitleaks`, `Semgrep`, `Trivy`, `OWASP ZAP`), evaluation metrics, and accuracy-claims policy. |

---

## 2. Cross-Document Consistency & PR Sign-Off Checklist

- [x] **Deployment & Budget Alignment:** Every doc enforces **Hybrid** architecture and **Free / minimal-cost** tiered routing, caching, and bounded retries (`DECISIONS.md`, `PRODUCT_SPEC.md`, `SYSTEM_ARCHITECTURE.md`, `AGENT_SPECIFICATIONS.md`, `SECURITY_REQUIREMENTS.md`).
- [x] **Endpoint Consistency:** All 11 API groups (`/auth/*`, `/dashboard`, `/scans/*`, `/scans/media/{taskId}`, `/privacy/check`, `/ai-advisor/*`, `/threat-intel`, `/incidents/*`, `/reports/{id}`, `/history`, `/extension/*`) match `src/lib/api/contracts.ts`, `validators.ts`, `extension.ts`, and `media-job-client.ts`.
- [x] **Agent ID Consistency:** All 12 agents (`AG-01` .. `AG-12`) match identically across `AGENT_SPECIFICATIONS.md` and `src/data/platform.ts`.
- [x] **Database Schema Count:** All **19 PostgreSQL tables** are defined in `SYSTEM_ARCHITECTURE.md` with explicit PKs, RLS scope keys, and retention TTLs.
- [x] **Trust & Safety Rules Unified:** `HTTPS != safe`, `no match != safe`, `SPF/DKIM/DMARC = evidence only`, `no AI platform is 100% safe`, `no single-model media verdict`, separate Risk / Confidence / Unknowns, and zero automated account/payment actions appear consistently across all specs.
- [x] **Design-Token Terminology:** All docs reference CSS `:root` variables in `src/styles/tokens.css` with **zero hardcoded hex colors** anywhere in `docs/` or feature components.
- [x] **Secret & HTML Hygiene:** `.gitignore` ignores `.env*` (negating `!.env.example`), local media fixtures, and `.worktrees/`; frontend verified with `0` unsafe HTML/eval patterns and `sanitizeForExport()` on all exports.
- [x] **PR Branch Hygiene:** Ready for review on `docs/source-of-truth` before branching `feat/backend-core`, `feat/agents-mvp`, and `feat/extension-v3`.
