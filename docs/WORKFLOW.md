# CyberGuard AI — Git Branch & Worktree Workflow

> **Status:** Active  
> **Architecture & Budget Lock:** [DECISIONS.md](./DECISIONS.md)  
> **Design Tokens:** [`src/styles/tokens.css`](../src/styles/tokens.css)  
> **Extension Companion:** [`cyberguard-extension/README.md`](../cyberguard-extension/README.md)

This guide defines the branch naming convention and isolated `git worktree` workflow so frontend, backend, multi-agent, and security hardening work can proceed in parallel without branch thrashing or `.next` lock collisions.

---

## 1. Canonical Branch Map

| Branch | Purpose | Typical Owner / Area |
| :--- | :--- | :--- |
| `main` | Verified, releasable integration branch. Protected — merge via reviewed PRs only. | Release / CI |
| `docs/source-of-truth` | Architecture locks, ADRs, API contract docs, security policies (`docs/`). | Architecture / Docs |
| `feat/backend-core` | FastAPI `/api/v1/*` routes, Supabase schema/migrations, auth JWT/cookie middleware, rate limits. | Backend |
| `feat/agents-mvp` | Multi-agent intake, Presidio redaction worker, threat-intel adapters, media job queue & SSE/WS streams. | AI / Agents |
| `feat/extension-v3` | Manifest V3 companion (`cyberguard-extension/`), popup UI, `check-url` client, minimal-permission checks. | Extension |

> **Frontend feature branches** follow `feat/ui-<scope>` (e.g., `feat/ui-report-exports`), and **security/QA fixes** follow `fix/sec-<scope>` or `fix/a11y-<scope>`.

---

## 2. Worktree Hygiene (Parallel Work Without Stashing)

Keep sibling worktrees outside the main repo folder (or under an ignored `.worktrees/` directory — see [`.gitignore`](../.gitignore)) so `node_modules`, `.next`, and IDE indexes stay cleanly isolated.

### PowerShell (Windows)

```powershell
# 1. Inspect current branches and worktrees
git status
git worktree list

# 2. Create isolated sibling worktrees from main
git worktree add -b docs/source-of-truth ..\cyber-docs main
git worktree add -b feat/backend-core ..\cyber-backend main
git worktree add -b feat/agents-mvp ..\cyber-agents main
git worktree add -b feat/extension-v3 ..\cyber-extension main

# 3. Verify all worktrees are registered
git worktree list
```

### POSIX Shell (macOS / Linux / WSL)

```bash
git worktree add -b docs/source-of-truth ../cyber-docs main
git worktree add -b feat/backend-core ../cyber-backend main
git worktree add -b feat/agents-mvp ../cyber-agents main
git worktree add -b feat/extension-v3 ../cyber-extension main
```

### Cleaning Up Merged Worktrees

```powershell
# Remove a finished worktree and prune stale git metadata
git worktree remove ..\cyber-docs
git worktree prune

# Delete the branch once merged into main
git branch -d docs/source-of-truth
```

---

## 3. Repository Rules & Merge Checklist

Before merging any branch back into `main`:

1. **Secrets & Env Safety**
   - Never commit `.env`, `.env.local`, API keys, Supabase service-role keys, certificates, or raw media test fixtures (verify against [`.gitignore`](../.gitignore)).
   - Only [`.env.example`](../.env.example) belongs in version control, using placeholder values.
2. **Design-Token & Modularity Rule**
   - Zero hardcoded hex colors outside [`src/styles/tokens.css`](../src/styles/tokens.css) (including inside docs and feature specs).
   - Keep buttons, cards, badges, inputs, dropzones, steppers, and modals modular and exported through barrel `index.ts` files.
3. **API & Security Checks**
   - Frontend: run `npm run lint`, `npx tsc --noEmit`, and `npm run build` (stop any running `next dev` server holding `.next` before `next build` on Windows).
   - Verify no unsafe HTML injection (`dangerouslySetInnerHTML`, `innerHTML`, `eval`) or raw secret logging (`console.*`).
   - Keep **Risk Level**, **Confidence**, and **Unknown / Unverified** states explicitly separated.
4. **Conventional Commits**
   - Use clear scopes: `docs(decisions): ...`, `feat(backend): ...`, `feat(agents): ...`, `feat(extension): ...`, `fix(security): ...`.

---

## 4. Parallel Dev Port Allocation

Avoid port and lock collisions when running multiple worktrees simultaneously:

| Worktree / Service | Default Port | Notes |
| :--- | :--- | :--- |
| Frontend (`next dev`) | `3000` | Main workspace (`c:\Users\yugal\Desktop\cyber`) |
| Backend API (`uvicorn`) | `8000` | `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1` |
| Isolated Worker / Docs Preview | `8001` / `3001` | Separate `.next` or Python venv per worktree |

---

## 5. Related Documents

- [DECISIONS.md](./DECISIONS.md) — Locked Hybrid deployment and Free/minimal-cost budget rules.
- [`.env.example`](../.env.example) — Public frontend environment configuration template.
- [`cyberguard-extension/README.md`](../cyberguard-extension/README.md) — Manifest V3 minimum-permission companion spec.
