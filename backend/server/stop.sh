#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

compose down
echo "Appwrite stopped. Data volumes are kept."
