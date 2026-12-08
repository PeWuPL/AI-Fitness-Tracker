#!/usr/bin/env bash
# Backend (Symfony) w Dockerze. Port: BACKEND_PORT (domyślnie 8000).
set -euo pipefail
source "$(dirname "$0")/_common.sh"

case "${1:-start}" in
    start)
        compose up -d --build php
        compose exec php composer install -n
        # Klucze JWT per maszyna (gitignore); hasło w backend/.env.local (wzór: .env.local.example).
        # "php bin/console": przy końcach linii CRLF bezpośrednie bin/console nie działa.
        compose exec php php bin/console lexik:jwt:generate-keypair --skip-if-exists
        compose exec php php bin/console doctrine:migrations:migrate -n --allow-no-migration
        echo "Backend: http://localhost:$BACKEND_PORT  (API: http://localhost:$BACKEND_PORT/api)"
        ;;
    stop)  compose stop php ;;
    logs)  compose logs -f php ;;
    shell) compose exec php bash ;;
    *)     usage; exit 1 ;;
esac
