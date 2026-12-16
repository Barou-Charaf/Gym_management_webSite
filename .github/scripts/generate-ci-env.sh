#!/usr/bin/env bash
set -euo pipefail

: "${GITHUB_ENV:?GITHUB_ENV must point to the job environment file}"

# Mask credentials before making them available to subsequent job steps.
write_secret() {
  printf '::add-mask::%s\n' "$2"
  printf '%s=%s\n' "$1" "$2" >> "$GITHUB_ENV"
}

mysql_password=$(openssl rand -hex 32)
write_secret MYSQL_PASSWORD "$mysql_password"
write_secret SPRING_DATASOURCE_PASSWORD "$mysql_password"
write_secret MYSQL_ROOT_PASSWORD "$(openssl rand -hex 32)"
write_secret JWT_SECRET "$(openssl rand -hex 64)"
write_secret CHAT_ENCRYPTION_KEY "$(openssl rand -base64 32)"
