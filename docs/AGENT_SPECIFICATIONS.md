# CyberGuard AI — Multi-Agent Specifications & LangGraph Workflows

> **Status:** Locked Engineering Contract (Pre-Build Step 3)  
> **Product Spec:** [PRODUCT_SPEC.md](./PRODUCT_SPEC.md)  
> **System Architecture:** [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)  
> **API Contracts:** [API_CONTRACTS.md](./API_CONTRACTS.md)  
> **Frontend Agent Matrix:** [`src/data/platform.ts`](../src/data/platform.ts)

---

## 1. Standard Agent Package Layout

Every specialized agent lives in its own isolated Python package following this strict layout:

```text
backend/app/agents/<agent_slug>/
  agent.py       # LangGraph node wrapper (stateless, timeout-bounded, circuit-breaker ready)
  schemas.py     # Strict Pydantic v2 input/output models extending shared base contracts
  service.py     # Deterministic heuristics + optional tiered LLM / worker orchestration
  tools.py       # Scoped external/local tool adapters (cached, quota-aware, secret-safe)
  prompts.py     # Versioned system/user prompt templates (no hardcoded secrets)
  tests/         # Unit, fixture, adversarial prompt-injection, and unknown-state tests
```

---

## 2. Shared Pydantic / JSON Schemas

All 12 agents exchange strictly typed payloads containing explicit `confidence`, `unknowns`, `limitations`, and `evidence_citations`:

```json
{
  "AgentInput": {
    "task_id": "string (required)",
    "workspace_id": "uuid (required)",
    "modality": "url | email | sms | image | audio | video | document | prompt",
    "sanitized_payload": "string | object (secrets pre-masked)",
    "metadata": "Record<string, string | number | boolean>",
    "timeout_ms": "integer (bounded, default 5000)"
  },
  "EvidenceItem": {
    "id": "string",
    "label": "string",
    "detail": "string (secret-safe)",
    "severity": "critical | high | medium | low | unknown",
    "source": "string",
    "reliability": "A | B | C",
    "observed_at": "ISO-8601 UTC string"
  },
  "AgentFinding": {
    "agent_code": "AG-01 .. AG-12",
    "status": "complete | skipped | unknown | error",
    "duration_ms": "integer",
    "risk_signal": "number | null (0..100, null when unknown/skipped)",
    "confidence": "number | null (0..100, null when unverified)",
    "evidence_citations": "EvidenceItem[]",
    "unknowns": "string[]",
    "limitations": "string[]",
    "summary": "string (plain language, masked)"
  },
  "RiskAssessment": {
    "risk_level": "critical | high | medium | low | unknown",
    "experimental_score": "number | null (0..100, requires calibration)",
    "confidence_percent": "number | null (0..100)",
    "confidence_band": "high | moderate | low | unverified",
    "trust_status": "unknown | unverified | evidence-only | verified",
    "score_formula_version": "exp-v1 (uncalibrated)",
    "component_scores": {
      "T_threat_intel": "number | null",
      "B_behavioral_language": "number | null",
      "I_identity_infra": "number | null",
      "C_content_media": "number | null",
      "S_secret_privacy": "number | null"
    }
  },
  "FinalReport": {
    "id": "string",
    "title": "string",
    "scanner": "website | message | email | media",
    "target_preview": "string (masked)",
    "assessment": "RiskAssessment",
    "evidence_citations": "EvidenceItem[]",
    "unknowns": "string[]",
    "limitations": "string[]",
    "recommendations": "string[]",
    "agent_trace": "AgentFinding[]"
  }
}
```

> **Mapping to Frontend Contract:** `FinalReport` maps directly to `ReportDetailResponse` in [`src/lib/api/contracts.ts`](../src/lib/api/contracts.ts) (`riskLevel`, `confidencePercent`, `confidenceBand`, `trustStatus`, `evidence`, `unknowns`, `limitations`, `recommendations`, `agentTrace`). Risk and Confidence are **never** collapsed into one score.

---

## 3. Experimental Risk Scoring Formula (Uncalibrated)

For research/prototype ranking during MVP development, `AG-12` (`Verdict Composer`) may compute an auxiliary composite index **separately** from `confidence`:

$$R = 0.30T + 0.25B + 0.20I + 0.15C + 0.10S$$

- `T` (`0.30`) — **Threat Intel** signal (cached IOC hits weighted by source reliability & freshness).
- `B` (`0.25`) — **Behavioral / Language** cues (urgency, payment/OTP coercion, prompt-injection patterns).
- `I` (`0.20`) — **Identity / Infrastructure** signals (domain age, redirect hops, homograph swap, SPF/DKIM/DMARC evidence).
- `C` (`0.15`) — **Content / Media** anomaly signals (compression/vocoder/flicker/macro indicators).
- `S` (`0.10`) — **Secret / Privacy** exposure severity (unmasked API keys, credentials, PII leaks).

> **CALIBRATION WARNING:** These weights are **experimental and uncalibrated**. They require labeled benchmark validation, false-positive/false-negative tuning, and Platt/temperature scaling before any automated blocking enforcement. When any required signal is missing or unreachable, preserve explicit `unknown` / `unverified` states rather than zero-filling.

---

## 4. All 12 Specialized Agents (`AG-01` .. `AG-12`)

| Code | Agent | Slug | Primary Responsibilities | Strict Non-Goals / Guardrails |
| :--- | :--- | :--- | :--- | :--- |
| **AG-01** | **PhishGuard Agent** | `phish_guard` | Email/BEC lure heuristics, urgency tone, Reply-To mismatch, SPF/DKIM/DMARC evidence parsing. | Never treat SPF/DKIM/DMARC `pass` as proof of trustworthiness; never auto-reply/delete emails. |
| **AG-02** | **URL Detective** | `url_detective` | URL normalization, query-secret stripping, redirect-hop tracing, RDAP domain age, homograph/lookalike checks. | Never treat HTTPS as safe; never probe private/RFC1918/`.internal` hosts (mark `unknown`). |
| **AG-03** | **SMS Sentinel** | `sms_sentinel` | Smishing templates, short-link extraction, alphanumeric sender spoofing notes, fee/OTP lure scoring. | Never intercept E2EE chats or claim carrier STIR/SHAKEN attestation without live provider data. |
| **AG-04** | **Deepfake Vision** | `deepfake_vision` | Image container/EXIF integrity check, pixel-noise/compression heuristics, C2PA provenance presence. | Never declare an image definitely "real" or "fake" from one model; treat stripped EXIF as `unknown`. |
| **AG-05** | **VoiceShield Audio** | `voice_shield` | Audio format validation, spectral cadence & vocoder smoothing screening, pause-variance cues. | Never perform biometric voice-ID profiling or output single-model certainty verdicts. |
| **AG-06** | **Video Verifier** | `video_verifier` | Keyframe flicker checks, lip-sync alignment cues, container metadata review (isolated worker). | Never retain raw video past TTL; never claim conclusive authenticity from one detector. |
| **AG-07** | **Document Inspector** | `doc_inspector` | MIME check, double-extension tricks (`.pdf.iso`), macro-enabled Office flags, archive warnings. | Never execute macros/binaries on API host; mark unparsed embedded PDF images as `unknown`. |
| **AG-08** | **Prompt Firewall** | `prompt_firewall` | Instruction-override detection, jailbreak cues, system-prompt & secret-exfiltration heuristics. | Never claim 100% protection against all novel adversarial prompts. |
| **AG-09** | **Identity Watch** | `identity_watch` | Token/session anomaly hints, credential-exposure cues, breached-account recovery checklist triggers. | Never store raw passwords, OTP codes, or perform automatic account resets. |
| **AG-10** | **Privacy Redactor** | `privacy_redactor` | Presidio / regex detection and masking of Email, Phone, Address, API Key, Bearer/JWT, Password, Card PAN. | Never log or persist unmasked secret values; force-mask credentials in all exports. |
| **AG-11** | **Intel Correlator** | `intel_correlator` | Cached lookup across URLhaus/AbuseIPDB/VirusTotal/OTX, freshness & quota tracking, `pgvector` similarity. | Never interpret **no match** as **safe**; surface `stale` / `quota_limited` badges explicitly. |
| **AG-12** | **Verdict Composer** | `verdict_composer` | Synthesizes agent outputs into separated `RiskAssessment`, `unknowns`, `limitations`, citations, and manual playbooks. | Never collapse Risk and Confidence into one number; never execute financial or account actions. |

---

## 5. LangGraph Orchestrator Workflows

Each workflow runs deterministic intake and privacy redaction **before** any external threat-intel or LLM call (aligning with the Hybrid + Free/minimal-cost budget lock):

```mermaid
flowchart LR
    Start["Intake & Validation"] --> Redact["AG-10 Privacy Redactor"]
    Redact --> Route{"Modality Router"}
    Route -->|"Website"| Web["AG-02 -> AG-11"]
    Route -->|"Message / Email"| Comms["AG-01 / AG-03 -> AG-02 -> AG-11"]
    Route -->|"Media / Doc"| Media["AG-04 / AG-05 / AG-06 / AG-07 (Celery)"]
    Route -->|"AI Prompt"| Prompt["AG-08 -> AG-09"]
    Web --> Compose["AG-12 Verdict Composer"]
    Comms --> Compose
    Media --> Compose
    Prompt --> Compose
    Compose --> Report["Persist Masked Report + Emit SSE/WS"]
```

1. **Website Scan Workflow:** `AG-10` (strip query tokens) -> `AG-02` (normalize, RDAP, homograph, redirect hops; abort private hosts as `unknown`) -> `AG-11` (cached IOC lookup) -> `AG-12` (Risk + Confidence + Unknowns + Safer Official Alternative).
2. **Message / Email Workflow:** `AG-10` (mask body secrets/PII) -> `AG-01` (headers/Reply-To/attachments) or `AG-03` (smishing/sender ID) -> `AG-02` (extracted links) -> `AG-11` -> `AG-12`.
3. **Media & Document Workflow (Async Celery):** Client MIME/size guard -> signed ephemeral S3 upload -> `taskId` returned -> `AG-04` / `AG-05` / `AG-06` / `AG-07` in isolated worker -> Redis pub/sub stage events (`metadata`, `frame_sampling`, `audio_analysis`, `complete`) -> `AG-12` with mandatory single-model disclaimer -> ephemeral S3 object deleted.
4. **AI Prompt Privacy Workflow:** `AG-10` (entity spans & forced secret masking) -> `AG-08` (injection/exfiltration heuristics) -> `AG-09` (if credential exposed, trigger rotation guidance) -> `AG-12` (safer prompt rewrite + platform policy hint).
5. **Incident Response Workflow:** Manual intake or linked `report_id` -> `AG-09` / `AG-12` map to recovery playbook template (`todo` steps + official resources only — zero automated account/payment changes).
6. **Chrome Protection Workflow (`check-url`):** MV3 service worker masks query tokens -> `POST /api/v1/extension/check-url` -> fast cached path (`AG-02` + `AG-11`, `5 s` timeout) -> graceful `unknown` offline fallback if API unreachable.
