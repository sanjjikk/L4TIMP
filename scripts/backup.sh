#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="./backups"
mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILE="$BACKUP_DIR/media_security_${TIMESTAMP}.sql.gz"

docker exec media-security-postgres pg_dump -U "${POSTGRES_USER:-postgres}" "${POSTGRES_DB:-media_security}" | gzip > "$FILE"
echo "Backup saved to $FILE"
