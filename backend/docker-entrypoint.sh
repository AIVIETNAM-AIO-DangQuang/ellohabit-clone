#!/bin/sh
set -eu

# Optional single-instance migration hook (prefer dedicated `migrate` service in multi-replica prod)
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
  echo "[entrypoint] Running Alembic database migrations..."
  alembic upgrade head
fi

exec "$@"
