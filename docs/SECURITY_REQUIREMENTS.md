# CyberGuard AI — Security & Privacy Requirements

> **Status:** Locked Pre-Build Security Baseline  
> **Architecture:** [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) · **Decisions:** [DECISIONS.md](./DECISIONS.md)  
> **Agents:** [AGENT_SPECIFICATIONS.md](./AGENT_SPECIFICATIONS.md) · **API Contracts:** [API_CONTRACTS.md](./API_CONTRACTS.md)  
> **Frontend Headers:** [`next.config.ts`](../next.config.ts) · **Redaction Guard:** [`src/lib/redaction-guard.ts`](../src/lib/redaction-guard.ts)

---

## 1. Fifteen Mandatory Security & Privacy Principles

| # | Principle | Concrete Engineering Requirement | Enforcement Point |
| :--- | :--- | :--- | :--- |
| **1** | **SSRF Isolation** | Block private RFC1918, loopback (`127.0.0.1`/`::1`), link-local, `.internal`, and cloud metadata (`169.254.169.254`) targets; resolve & re-validate DNS per hop to stop DNS rebinding; cap redirect hops (max 5). | `AG-02` URL Detective + FastAPI egress firewall |
| **2** | **Isolated File Sandboxing & AV Limits** | Enforce strict MIME + size limits (Image `15 MB`, Audio `25 MB`, Video `50 MB`, Doc `20 MB`, Email `10 MB`); run ClamAV / YARA scanning inside isolated Celery workers with CPU/memory/time limits. Never execute macros or binaries on the API host. | `DropzoneCard` + Celery worker containers |
| **3** | **Redaction Before External LLM** | Run deterministic PII/secret masking (`AG-10` / `redaction-guard.ts`) **before** every external threat-intel enrichment, LLM call, preview, or export. | Client guard + `AG-10` LangGraph gate |
| **4** | **Zero Raw Secret / Password Logging** | Never log raw passwords, API keys, Bearer/JWT tokens, cookies, prompts, or uploaded bytes in `console.*`, backend logs, error trackers, or exports. (`error.tsx` logs `error.name` and `error.digest` only.) | `sanitizeForExport()`, CI grep gate, structured logger |
| **5** | **PostgreSQL RLS & Tenant Scoping** | Enable Row-Level Security (`default deny`) on all tenant tables scoped by `workspace_id` and `auth.uid()`. Reference tables (`threat_indicators`, `ai_platform_policies`) are read-only for users. | Supabase/Postgres migrations + integration tests |
| **6** | **Encrypted Secrets & Transport** | TLS everywhere; backend secrets stored only in secret manager / env (never committed); `HttpOnly; SameSite=Lax; Secure` session cookies; `.env*` ignored except `.env.example`. | [`.gitignore`](../.gitignore), Supabase/KMS, FastAPI middleware |
| **7** | **Human Approval for Sensitive Actions** | CyberGuard AI **never** executes automatic password resets, account lockouts, email deletions, or financial transactions. Playbooks output manual checklists and official external resource links only. | `PlaybookStepper` + `AG-12` guardrails |
| **8** | **Manifest V3 Minimum Permissions** | Chrome companion requests only `activeTab`, `storage`, and `declarativeNetRequest` — zero `<all_urls>` harvesting and zero content scripts reading passwords or form inputs. Query secrets are stripped before `POST /api/v1/extension/check-url`. | [`cyberguard-extension/manifest.json`](../cyberguard-extension/manifest.json) |
| **9** | **No Unsafe HTML / Injection Surfaces** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, or `eval(`. Strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`. | [`next.config.ts`](../next.config.ts) + ESLint / Semgrep |
| **10** | **Least-Privilege Service Roles** | Separate DB/storage roles for Web API, Celery workers, feed-ingestion scheduler, and append-only audit writer. Never pass raw file bytes through Redis payloads. | Docker / infra IAM policy |
| **11** | **Ephemeral Retention & Verified Deletion** | Raw uploads live in S3 under short TTL and delete post-scan or on cancel. Support single-report `DELETE`, bulk `Promise.allSettled` delete with partial-failure reporting, and full workspace history purge clearing client caches (`storage-cleanup.ts`). | `S3 lifecycle` + [`src/lib/storage-cleanup.ts`](../src/lib/storage-cleanup.ts) |
| **12** | **Honest Uncertainty & Evidence Rules** | Explicitly state `HTTPS != safe`, `no match != safe`, `SPF/DKIM/DMARC = evidence only`, `no AI platform is 100% safe`, and `no single-model media verdict`. Separate Risk, Confidence, and Unknowns everywhere. | UI badges + `AG-12` schemas |
| **13** | **Bounded Timeouts, Retries & Quotas** | Require finite timeouts, `AbortSignal`, `Idempotency-Key` support, exponential backoff (max 2–3 retries), `120 s` media job max window, and explicit `stale` / `quota_limited` badges under the Free/minimal-cost tier. | [`src/lib/api/client.ts`](../src/lib/api/client.ts) + [`media-job-client.ts`](../src/lib/streams/media-job-client.ts) |
| **14** | **Strict Runtime Schema Validation** | Validate every inbound/outbound payload using Pydantic v2 (backend) and zero-dependency validators (`src/lib/api/validators.ts`, frontend). Fail loudly with `VALIDATION_ERROR` rather than rendering malformed data. | API boundary + `apiRequest()` |
| **15** | **Immutable Append-Only Audit Trail** | Record security-relevant actions (login, export, delete, purge, consent toggle) in append-only `audit_logs` with zero raw payloads or secrets; revoke `UPDATE`/`DELETE` grants. | Postgres `audit_logs` table |

---

## 2. CI/CD Security Gates

Run automatically on every pull request targeting `main` (and nightly on `main`):

| Gate Tool | Scope | Failure Threshold | Artifact / Action |
| :--- | :--- | :--- | :--- |
| **Gitleaks** | Full Git diff & working tree | Any committed secret / API key / token (`exit != 0`) | Block merge; rotate immediately if leaked |
| **Semgrep** | TypeScript/Next.js + Python/FastAPI SAST | Any `ERROR` severity finding (XSS, SSRF, injection, unsafe `eval`) | Annotate PR inline; block merge |
| **Trivy** | `package-lock.json`, Python deps, Docker images | Any unmitigated `CRITICAL` or fixable `HIGH` CVE | Generate SBOM + fail build |
| **OWASP ZAP** | Dynamic scan against preview/staging `/api/v1/*` & routes | High-severity header, cookie, CORS, or injection alerts | Upload HTML/SARIF report before release |
| **Frontend Static Checks** | `npm run lint`, `npx tsc --noEmit`, `npm run build`, hex audit | Any error, unsafe HTML hit, or hardcoded hex outside `src/styles/tokens.css` | Mandatory merge check |

---

## 3. Evaluation Metrics & Benchmarking

Every model, prompt template, or scoring-weight update (including the experimental formula $R = 0.30T + 0.25B + 0.20I + 0.15C + 0.10S$) must be evaluated against a versioned, redacted benchmark suite before promotion:

| Metric | Target Direction | Why It Matters |
| :--- | :--- | :--- |
| **Precision** | Maximize | Avoids alert fatigue and false blocking of legitimate domains/files. |
| **Recall** | Maximize | Minimizes missed phishing, malware, deepfakes, and secret leaks. |
| **FPR / FNR** | Minimize (reported per modality) | Separately tracks false alarms vs. missed threats across imbalanced classes. |
| **Calibration (ECE / Brier)** | Minimize | Ensures reported `confidencePercent` reflects real-world accuracy. |
| **P50 / P95 Latency** | Within SLA (fast check < 1 s target; async bounded) | Keeps free-tier compute responsive and predictable. |
| **Cost per Scan** | Minimize (Free / minimal-cost tier lock) | Enforces local-first heuristics & caching prior to paid model calls. |
| **Grounded-Evidence %** | Maximize | Measures % of flagged claims backed by reproducible citations rather than unsupported prose. |

---

## 4. "No Unverified Accuracy Claims" Rule

- No UI copy, marketing headline, API response, or exported report may claim **"100% accurate"**, **"100% safe"**, **"guaranteed phishing-free"**, or **"definitely real / fake"** without reproducible, versioned benchmark evidence signed off by engineering review.
- Every numerical accuracy/latency metric shown in mock UI preview components must be tagged as **preview / sample data** until replaced by measured production telemetry.
- All UI styling for warning, danger, unknown, and evidence indicators must derive solely from CSS `:root` variables inside [`src/styles/tokens.css`](../src/styles/tokens.css) (zero hardcoded hex values).
