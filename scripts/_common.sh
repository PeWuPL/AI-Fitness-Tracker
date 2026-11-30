# Wspólne funkcje dla scripts/backend.sh i scripts/frontend.sh (source, nie uruchamiać).
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export UID GID="${GID:-$(id -g)}"
export BACKEND_PORT="${BACKEND_PORT:-8000}" FRONTEND_PORT="${FRONTEND_PORT:-3000}"

if ! docker info >/dev/null 2>&1; then
    echo "Brak dostępu do Dockera. Uruchom demona albo dodaj się do grupy:" >&2
    echo "  sudo usermod -aG docker \$USER   # potem wyloguj się i zaloguj ponownie" >&2
    exit 1
fi

compose() { docker compose "$@"; }

usage() {
    cat <<USAGE
Użycie: [BACKEND_PORT=8000] [FRONTEND_PORT=3000] $(basename "$0") [polecenie]
  start   uruchom serwer w tle (domyślnie)
  stop    zatrzymaj serwer
  logs    pokaż logi (Ctrl+C kończy)
  shell   powłoka w kontenerze
USAGE
}
