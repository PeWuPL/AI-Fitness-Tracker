#!/usr/bin/env bash
# Frontend (Next.js) w Dockerze. Port: FRONTEND_PORT (domyślnie 3000).
set -euo pipefail
source "$(dirname "$0")/_common.sh"

# Brakujący katalog Docker utworzyłby jako root — najpierw sprawdzamy.
if [[ "${1:-start}" =~ ^(start|shell)$ && ! -f frontend/package.json ]]; then
    echo "Brak frontend/package.json — projekt Next.js nie został jeszcze utworzony." >&2
    exit 1
fi

case "${1:-start}" in
    start)
        compose up -d php frontend   # /api/* jest proxowane do backendu
        echo "Frontend: http://localhost:$FRONTEND_PORT  (npm install trwa przy pierwszym starcie: $(basename "$0") logs)"
        ;;
    stop)  compose stop frontend ;;
    logs)  compose logs -f frontend ;;
    shell) compose run --rm --no-deps frontend sh ;;
    *)     usage; exit 1 ;;
esac
