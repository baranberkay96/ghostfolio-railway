# syntax=docker/dockerfile:1
#
# Ghostfolio 3.101.0 for Railway.
#
# Base: the official image ghostfolio/ghostfolio:3.101.0 (Node 22, Debian
# slim, pushed 2026-11-28), pinned by digest. To upgrade, change the tag and
# digest together and redeploy (migrations run at start).
#
# railway-start.sh replaces the upstream entrypoint: it runs the same
# migrations and seed (with retries), then railway-bootstrap.js creates the
# admin user from GHOSTFOLIO_ADMIN_TOKEN and closes sign-up before the API
# starts listening, so nobody can claim the instance first.
FROM ghostfolio/ghostfolio:3.101.0@sha256:e23dd1e608986e23365a5e6a357c3ad049c8e11343390449f6798dd54704cb2e
COPY --chmod=0755 railway-start.sh /ghostfolio/railway-start.sh
COPY --chmod=0644 railway-bootstrap.js /ghostfolio/apps/api/railway-bootstrap.js
ENV PORT=3333 HOST=0.0.0.0
EXPOSE 3333
CMD ["/ghostfolio/railway-start.sh"]
