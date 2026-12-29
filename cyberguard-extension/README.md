# CyberGuard AI — Manifest V3 Extension Bridge Starter

Minimal companion extension spec linked to `/integrations` inside the Next.js app.

## Security Guarantees
- Minimal MV3 permissions only: `activeTab`, `storage`, `declarativeNetRequest`.
- Zero content scripts harvest passwords, cookies, or form input values.
- Query parameters matching common secret keys (`token`, `auth`, `key`, `secret`, `password`, `session`, `sig`, `code`) are masked before calling `POST /api/v1/extension/check-url`.
- Requests time out after `5,000 ms` and return an explicit `unknown` offline fallback rather than silently marking sites safe.
