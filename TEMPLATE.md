# TEMPLATE: Ghostfolio 3.101 Wealth and Portfolio Tracker (Postgres, Redis)

## Services

| Service | Source | Public | Healthcheck | Volume | Restart |
|---|---|---|---|---|---|
| Ghostfolio | repo `baranberkay96/ghostfolio-railway`, root `/services/ghostfolio` (`FROM ghostfolio/ghostfolio:3.101.0@sha256:e23dd1e6…`, pushed 2026-11-28) | 3333 | `/api/v1/health`, 900 s | — | ALWAYS |
| Postgres | `postgres-ssl:18.6@sha256:4fc833b4…` | no | — | `/var/lib/postgresql/data` | ON_FAILURE |
| Redis | `redis:8.2.11@sha256:b0b01167…` | no | — | `/data` | ON_FAILURE |

Generated: `GHOSTFOLIO_ADMIN_TOKEN` (48), `ACCESS_TOKEN_SALT`, `JWT_SECRET_KEY` (64), DB/Redis passwords.

## Design

- `railway-start.sh` = upstream entrypoint (migrate deploy with retries, seed) + `railway-bootstrap.js` (Prisma): no ADMIN → create ADMIN/ANONYMOUS user with `accessToken = HMAC-SHA512(salt, token)`, account + settings like `createUser()`, set `IS_USER_SIGNUP_ENABLED=false`; existing admin + version bump → re-hash token. Runs before `node main` (8.37/8.41).
- Invalid token (8.29) → not applied; a fresh install gets a random unknown token (locked).
- Stateless app service (no volume needed upstream).

## Improvements over market templates

- `koSYWQ` (38 deploys): unpinned image, `postgres:15` without SSL template, Redis over the **public TCP proxy**, `RAILWAY_RUN_UID=0`; first visitor becomes admin, sign-up open.
- `ghostfolio` (16) / `ghostfolio-railway` (1): `latest` tags, open first-admin, 2 GB heap (fails on Trial).
- This one: pinned, admin before serving, sign-up closed, private Redis, rate limiting, Trial-sized heap.

## Resources

| Service | Idle RAM | Typical |
|---|---|---|
| Ghostfolio | 0.41 GB measured | 0.4–0.8 GB |
| Postgres | ~0.08 GB | 0.1–0.3 GB |
| Redis | ~0.01 GB | — |

≈ $4–9/month + volumes. Each fits Trial; Hobby recommended.

## Verification checklist

- `/api/v1/health` 200; `GET /api/v1/info` shows sign-up off; anonymous `POST /api/v1/user` refused.
- Token login (`POST /api/v1/auth/anonymous`) → JWT; create an account and an activity; survive redeploy.
- `GHOSTFOLIO_ADMIN_TOKEN=abc` → SUCCESS, warning.

## Open questions

- Yahoo Finance data can be rate-limited from shared cloud IPs; add provider keys if prices are missing.
