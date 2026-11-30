# NOTICE

- **Ghostfolio** (https://github.com/ghostfolio/ghostfolio), AGPL-3.0, © Ghostfolio contributors. Used unmodified as the official image `ghostfolio/ghostfolio:3.101.0`. Checked against `Dockerfile`, `docker/entrypoint.sh`, `prisma/schema.prisma`, `apps/api/src/services/user/user.service.ts` and the configuration service at tag 3.101.0 on 2026-11-30. Source: https://github.com/ghostfolio/ghostfolio/tree/3.101.0
- `railway-bootstrap.js` re-implements Ghostfolio's token hashing (HMAC-SHA512 with `ACCESS_TOKEN_SALT`) to create the admin; written for this template, no upstream code copied.
- **Postgres** and **Redis** service definitions from Railway's templates.
- Not affiliated with or endorsed by Ghostfolio. Market data providers (e.g. Yahoo Finance) have their own terms.
