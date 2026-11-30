#!/bin/sh
# Railway start script for Ghostfolio (runs as the image's 'node' user).
set -u
log() { echo "railway-start: $*"; }
cd /ghostfolio/apps/api

i=0
until npx prisma migrate deploy; do
  i=$((i + 1))
  [ $i -ge 60 ] && { log "migrations failed repeatedly; exiting so Railway restarts the service"; exit 1; }
  log "database not ready, retrying migrations in 5 s"
  sleep 5
done
npx prisma db seed || log "seed failed (non-fatal)"
# Fail closed (STANDARD 8.37): never serve before the admin exists and sign-up is closed.
i=0
until node railway-bootstrap.js; do
  i=$((i + 1))
  [ $i -ge 10 ] && { log "admin bootstrap failed; not starting Ghostfolio (Railway restarts the service)"; exit 1; }
  sleep 5
done
unset GHOSTFOLIO_ADMIN_TOKEN
log "starting Ghostfolio"
exec node main
