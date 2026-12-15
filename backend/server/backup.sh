#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
require_env_file

BACKUP_ROOT="${ORDERUP_BACKUP_DIR:-$(env_value ORDERUP_BACKUP_DIR)}"
BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
mkdir -p "$BACKUP_ROOT"
DESTINATION="$(cd "$BACKUP_ROOT" && pwd)/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -m 700 "$DESTINATION"

compose exec -T postgresql pg_dump --format=custom --username "$(env_value _APP_DB_USER)" --dbname "$(env_value _APP_DB_SCHEMA)" > "$DESTINATION/postgresql.dump"

for volume in "${FILE_VOLUMES[@]}"; do
  docker run --rm -v "$(volume_name "$volume"):/source:ro" -v "$DESTINATION:/backup" "$HELPER_IMAGE" tar -czf "/backup/$volume.tar.gz" -C /source .
done

cp .env "$DESTINATION/server.env"
chmod 600 "$DESTINATION/server.env"
(cd "$DESTINATION" && checksum postgresql.dump server.env ./*.tar.gz > SHA256SUMS)

echo "Backup written to $DESTINATION"
echo "It contains server.env with every secret: copy it off-site encrypted."
