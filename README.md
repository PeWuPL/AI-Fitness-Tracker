# SAMOZAMYKACZ — aplikacja do mierzenia aktywności fizycznej

Projekt laboratoryjny: responsywna (mobile first) aplikacja webowa do zapisywania aktywności fizycznej
i wyświetlania wykresów dla każdej formy ćwiczeń.

- Backend (`backend/`): PHP 8.4, Symfony 8.1, API Platform, Doctrine ORM, SQLite
- Frontend: Next.js (TypeScript)

## Uruchomienie (Docker)

Wymagany tylko Docker z Compose — PHP, Composer i Symfony CLI są w kontenerze `php`.

```bash
scripts/backend.sh             # build, composer install, migracje, serwer: http://localhost:8000
scripts/frontend.sh            # Next.js z katalogu frontend/: http://localhost:3000
scripts/backend.sh stop|logs|shell     # (tak samo frontend.sh)
docker compose exec php bin/phpunit    # testy backendu
```

Dane testowe (tylko dev; **czyści bazę** `backend/var/data_dev.db` i ładuje od nowa):

```bash
docker compose exec php bin/console doctrine:fixtures:load -n
```

Konta (hasło `Demo1234!`): `demo@samozamykacz.local` (4 formy, ok. 60 dni aktywności),
`drugi@samozamykacz.local` (1 forma, 7 dni — do sprawdzania izolacji danych).

Klucze JWT (RS256, jednorazowo po sklonowaniu; `backend/config/jwt/*.pem` i `backend/.env.local` są w `.gitignore` — hasła nie commitujemy; bez kluczy logowanie nie zadziała):

```bash
cp backend/.env.local.example backend/.env.local   # wpisz własne JWT_PASSPHRASE
docker compose exec php bin/console lexik:jwt:generate-keypair
```

Inne porty: `BACKEND_PORT=8080 FRONTEND_PORT=3100 scripts/frontend.sh`.

Dokumentacja API: http://localhost:8000/api/docs (Swagger UI). Baza SQLite: `backend/var/data_dev.db`.

`GET /api/activities` — parametry: `from`, `to` (RRRR-MM-DD, włącznie), `exerciseType` (ID formy),
`sort` (`date` | `steps` | `caloriesBurned`), `order` (`asc` | `desc`), `page`.
Inny UID/GID niż 1000: `UID=$(id -u) GID=$(id -g) docker compose build`.

## Dokumentacja

Zobacz:
- `docs/SRS.md` — specyfikacja wymagań
- `docs/WBS.md` i `docs/estimates/` — podział prac i szacowanie (Delphi)
- `docs/OPEN_ISSUES.md` — otwarte kwestie
- `tools/wbs_build.py` — pierwotny generator arkuszy pakietów WBS (nie uruchamiać na obecnym pliku — patrz `AGENTS.md`)
- `AGENTS.md` — kontekst i zasady dla agentów AI (Claude Code, Codex, Cursor itd.)
- `CLAUDE.md` — import `AGENTS.md` dla Claude Code
