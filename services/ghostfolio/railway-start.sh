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
node railway-bootstrap.js || log "admin bootstrap failed (sign-up stays as configured)"
unset GHOSTFOLIO_ADMIN_TOKEN
log "starting Ghostfolio"
exec node main
