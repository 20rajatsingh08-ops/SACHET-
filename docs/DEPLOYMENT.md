# CyberGuard AI — Production Deployment Guide

> **Architecture:** Hybrid modular monolith + isolated worker processing ([DECISIONS.md](./DECISIONS.md))  
> **Compose File:** [`cyberguard-backend/docker-compose.prod.yml`](../../cyberguard-backend/docker-compose.prod.yml)

## 1. Container Hardening Summary

- **Non-root execution:** `Dockerfile` runs FastAPI and Celery under a dedicated non-root user.
- **Read-only root filesystems:** `api`, `worker`, and `redis` mount `read_only: true` with bounded `tmpfs: ["/tmp"]`.
- **Capability dropping:** `cap_drop: ["ALL"]` and `security_opt: ["no-new-privileges:true"]`.
- **Pinned image tags:** `pgvector/pgvector:0.8.0-pg16`, `redis:7.4.1-alpine`, `clamav/clamav:1.4.1`, `minio/minio:RELEASE.2024-11-07T00-52-20Z`.
- **Healthchecks & resource limits:** All services enforce CPU/memory limits and healthchecks.

## 2. Secret Injection (Zero `.env` Committed)

Never commit `.env` files to Git. Inject required environment variables at runtime via your secret manager (GitHub Environments, AWS Secrets Manager, Doppler, or Vault) before running Compose:

- `POSTGRES_PASSWORD`, `REDIS_PASSWORD`
- `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
- `SUPABASE_URL`, `SUPABASE_JWT_ISSUER`, `SUPABASE_JWKS_URL`
- `FIELD_ENCRYPTION_KEY` (Fernet 32-byte base64 key)
- Optional external provider keys (`OPENAI_API_KEY`, `VIRUSTOTAL_API_KEY`, etc.)

## 3. TLS Termination

Bind `api` to `127.0.0.1:8000` only and terminate TLS 1.3 at a reverse proxy (Caddy, Nginx, or Cloudflare Tunnel) enforcing:
- HSTS (`Strict-Transport-Security: max-age=31536000; includeSubDomains`)
- Security headers already set by [`next.config.ts`](../next.config.ts) and FastAPI middleware (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`).

## 4. Backup & Rollback

- **PostgreSQL Backup:**
  ```bash
  docker compose -f docker-compose.prod.yml exec -T postgres \
    pg_dump -U cyberguard -Fc cyberguard > backup_$(date +%F).dump
  ```
- **Schema Rollback:**
  ```bash
  alembic downgrade -1
  ```
- **Service Rollback:**
  Tag immutable release images before deploy and restore the prior image digest with `docker compose -f docker-compose.prod.yml up -d --no-build`.
