#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

if [ ! -f .env ]; then
  cp .env.example .env
  for token in $(grep -o '__[A-Z_]*__' .env | sort -u); do
    sed -i.bak "s/${token}/$(openssl rand -hex 24)/g" .env
  done
  rm -f .env.bak
  chmod 600 .env
  echo "Created backend/server/.env with fresh secrets. Keep a copy somewhere safe: backups cannot be read without it."
fi

compose up -d --remove-orphans --wait --wait-timeout "${ORDERUP_START_TIMEOUT:-900}"
echo "Appwrite is running at $(env_value APPWRITE_ENDPOINT | sed 's#/v1$##')"
