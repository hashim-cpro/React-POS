#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ] || [ ! -d "$1" ] || [ "${2:-}" != "--confirm-overwrite" ]; then
  echo "Usage: npm run server:restore -w @orderup/backend -- <backup folder> --confirm-overwrite" >&2
  echo "This replaces the Appwrite database, its files and backend/server/.env with the backup." >&2
  exit 1
fi

SOURCE="$(cd "$1" && pwd)"
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
(cd "$SOURCE" && checksum -c SHA256SUMS)

if [ -f .env ]; then cp .env ".env.before-restore-$(date -u +%Y%m%dT%H%M%SZ)"; fi
cp "$SOURCE/server.env" .env
chmod 600 .env

DB_USER="$(env_value _APP_DB_USER)"
DB_NAME="$(env_value _APP_DB_SCHEMA)"

compose down
compose up -d --wait postgresql
compose exec -T postgresql psql --username "$DB_USER" --dbname postgres -v ON_ERROR_STOP=1 \
  -c "DROP DATABASE IF EXISTS \"$DB_NAME\" WITH (FORCE)" \
  -c "CREATE DATABASE \"$DB_NAME\" OWNER \"$DB_USER\""
compose exec -T postgresql pg_restore --username "$DB_USER" --dbname "$DB_NAME" --no-owner --exit-on-error < "$SOURCE/postgresql.dump"

for volume in "${FILE_VOLUMES[@]}"; do
  docker run --rm -v "$(volume_name "$volume"):/target" -v "$SOURCE:/backup:ro" "$HELPER_IMAGE" \
    sh -c "find /target -mindepth 1 -delete && tar -xzf /backup/$volume.tar.gz -C /target"
done

compose up -d --remove-orphans --wait --wait-timeout "${ORDERUP_START_TIMEOUT:-900}"
echo "Restored $SOURCE"
