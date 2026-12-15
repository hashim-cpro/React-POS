#!/usr/bin/env bash
set -euo pipefail

SERVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="orderup"
FILE_VOLUMES=(appwrite-uploads appwrite-imports appwrite-functions appwrite-sites appwrite-certificates appwrite-config)
HELPER_IMAGE="alpine:3.22"

cd "$SERVER_DIR"

compose() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "Docker is not installed. Install Docker Engine with the Compose plugin first." >&2
    exit 1
  fi
  docker compose --project-directory "$SERVER_DIR" -f "$SERVER_DIR/docker-compose.yml" "$@"
}

env_value() {
  grep -E "^$1=" "$SERVER_DIR/.env" | tail -n 1 | cut -d= -f2- | sed -e "s/^['\"]//" -e "s/['\"]\$//"
}

require_env_file() {
  if [ ! -f "$SERVER_DIR/.env" ]; then
    echo "backend/server/.env is missing. Run npm run server:start -w @orderup/backend first." >&2
    exit 1
  fi
}

checksum() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$@"; else shasum -a 256 "$@"; fi
}

volume_name() {
  echo "${PROJECT_NAME}_$1"
}
