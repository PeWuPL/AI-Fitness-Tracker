# SAMOZAMYKACZ — aplikacja do mierzenia aktywności fizycznej

Projekt laboratoryjny: responsywna (mobile first) aplikacja webowa do zapisywania aktywności fizycznej
i wyświetlania wykresów dla każdej formy ćwiczeń.

- Backend (`backend/`): PHP 8.4, Symfony 8.1, API Platform, Doctrine ORM, SQLite
- Frontend: Next.js (TypeScript)

## Uruchomienie (Docker)

Wymagany tylko Docker z Compose — PHP, Composer i Symfony CLI są w kontenerze `php`.

```bash
docker compose up -d --build                                    # serwer: http://localhost:8000
docker compose exec php composer install
docker compose exec php bin/console doctrine:migrations:migrate -n
docker compose exec php bin/phpunit                             # testy
```

Dokumentacja API: http://localhost:8000/api. Baza SQLite: `backend/var/data_dev.db`.
Inny UID/GID niż 1000: `UID=$(id -u) GID=$(id -g) docker compose build`.

## Dokumentacja

Zobacz:
- `docs/SRS.md` — specyfikacja wymagań
- `docs/WBS.md` i `docs/estimates/` — podział prac i szacowanie (Delphi)
- `docs/OPEN_ISSUES.md` — otwarte kwestie
- `tools/wbs_build.py` — pierwotny generator arkuszy pakietów WBS (nie uruchamiać na obecnym pliku — patrz `AGENTS.md`)
- `AGENTS.md` — kontekst i zasady dla agentów AI (Claude Code, Codex, Cursor itd.)
- `CLAUDE.md` — import `AGENTS.md` dla Claude Code
