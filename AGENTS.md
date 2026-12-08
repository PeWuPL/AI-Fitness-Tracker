# AGENTS.md — Projekt SAMOZAMYKACZ (aplikacja aktywności fizycznej)

## What this project is
University lab project by team **SAMOZAMYKACZ**: a responsive (mobile-first) web app for logging
physical activity and showing charts per exercise type. Current phase: **KM2 (Podstawowe funkcjonalności) in progress** —
M1 (Przygotowanie) is merged on both backend and frontend (`backend/`, `frontend/`, PR #4–#16); KM2 auth/activities API, panel layout, registration, and login are merged (PR #17–#21), with logout (PR #22) and Record form (PR #23) open.

All project documents are written in **Polish**. Keep writing them in Polish unless asked otherwise.
The user prefers **concise, factual content** ("nie rozwijaj zbytnio, rzeczowo i konkretnie") and
wants template questions answered **directly** (bullet question → direct answer under it).

## Fixed decisions
From the lecturer's requirements ("SIWZ"):
- Backend: **PHP 8.2+ / Symfony**, ORM **Doctrine** (mandatory; the lab is about a PHP backend).
  Actual versions: PHP 8.4, Symfony 8.1 (pinned by the Docker image).
- Frontend: **Next.js (SPA, TypeScript)** talking to a Symfony **REST API** (API Platform).
- Mobile-first responsive UI; public part + closed (logged-in) part.
- RODO/GDPR: privacy policy page, cookie consent. (SRS OG-5 also says "data stored in the EU" —
  unclear for a local project, see `docs/OPEN_ISSUES.md` item 8.)
- Data model minimum: *zmienna* (exercise type) → *obserwacje* (date + value at minimum).
- Charts must support zoom and pan left/right.
- Theme: sport (agreed for the whole lab group). Tech outside the list → ask the lecturer on Teams.

Team decisions:
- Database: **SQLite** via Doctrine ORM + Doctrine Migrations (SRS 2.3).
- **Local project, no deployment** (2026-11-26): no deploy/CI/CD work, no e-mails/SMTP at all.
  Out of scope: activation e-mail (WF-1.2), password change (WF-10.2), account deletion (WF-10.5),
  password reset. The .docx still lists some of these; `docs/SRS.md` shows them struck through.
  HTTPS (IK-1) and the `Secure` cookie flag (IK-3) are open questions for local use (OPEN_ISSUES item 8).
- Data is entered **manually** (no sensor/device sync). Record screen's stopwatch/map are cosmetic only.

## User classes (final)
- **UŻ-1** Użytkownik niezalogowany — public pages only (home, privacy policy, register, log in).
- **UŻ-2** Użytkownik zarejestrowany — logs activities, charts, history (filter/sort), summaries,
  training goals, own exercise types, profile, logout. Sees only own data.
- **No administrator and no trainer/coach role** — both removed by the user. Do not reintroduce them.

## UI (as described by the user)
Bottom ribbon with 3 buttons: **Menu główne (Home)**, **Mierzenie aktywności (Record)**, **O mnie**.
- Home: chart of the user's favourite activity for the day (scrollable); swipeable cards
  (other charts / stats, configurable order); below: activity history with short summary.
- Record: form to enter exercise data.
- O mnie: summary for a period (default: month), training goals with progress, user panel (incl. logout).
- Also a "Szczegóły aktywności" (activity details) screen: view / edit / delete.
- History list sortable by **date, steps, burned calories**; activity has optional `kroki`, `spalone kalorie`.
- Not every SRS feature has work in the WBS packages yet (e.g. training goals, stats card, card
  configuration, high-contrast mode) — pending team decision, `docs/OPEN_ISSUES.md` item 5.

## Repo docs
- SRS master lives **outside the repo**: `../SRS-SAMOZAMYKACZ_2026.docx` (wins over `docs/SRS.md`).
  Don't edit it unless asked; the user fixes typos in the .docx themselves.
- WBS master is **the repo file** `docs/estimates/WBS_SAMOZAMYKACZ_2026.xlsx` since 2026-11-26 — the team
  edits it directly (assignments, task structure). `../WBS_SAMOZAMYKACZ_2026.xlsx` is **outdated**.
- `docs/SRS.md` — Markdown mirror of the SRS .docx (sections 1–8, UI-x, IP/IS/IK, WN, WIL, glossary proposal),
  plus struck-through out-of-scope items. When the .docx changes, re-read it and update the mirror.
- `docs/WBS.md` — sheets, phases, package table, hour totals, version history.
- `docs/estimates/WBS_SAMOZAMYKACZ_2026.xlsx` — master sheet `WBS - Czysty`, its split into `Backend` /
  `Frontend` with the team's assignments, and the legacy `WBS` sheet.
  Keep this one file name; git keeps history. No version suffixes (`_2`, `_3`…).
- `docs/OPEN_ISSUES.md` — unresolved questions and known inconsistencies. Check before editing docs.
- `docs/DESIGN.md` — UI requirements from the mockups (`docs/*.png`), IDs MK-x.y mapped to SRS UI-x, plus
  decisions on mockup-vs-SRS conflicts R-x (2026-11-30). Decided changes are in `docs/SRS.md` marked
  "zmiana 2026-11-30" (not yet in the .docx). Activity has no `wartość`/`notatka`; form has no `jednostka`;
  Record stopwatch and map are cosmetic (no GPS).
- `tools/wbs_build.py` — obsolete first-time generator of the derived sheets. **Do not run it** (see below).
- Reading the files: no pandoc/python-docx/openpyxl system-wide — parse .docx XML with `zipfile`,
  and use openpyxl from a throwaway venv (`pip install -r tools/requirements.txt`).

## Working with the WBS spreadsheet
Sheets in the repo file:
| Sheet | What it is |
|---|---|
| `WBS - Czysty` | **Master** (since 2026-11-30): in-scope task tree, 3 phases, hours. |
| `Backend` / `Frontend` | `WBS - Czysty` split by side — **work packages with assignments** (who does what). |
| `WBS` | **Legacy** — original tree incl. out-of-scope (red/struck-through) tasks. **Leave it alone.** |

- `WBS - Czysty` layout: A = phase (**Przygotowanie aplikacji / Podstawowe funkcjonalności aplikacji /
  Rozszerzone funkcjonalności aplikacji**), tree levels in **B–E** (B = top level),
  **K = Patryk Woźnicki (PW), L = Gracjan Grzeszczak (GG), M = Paweł Ewald (PE), N = Michał Marcinkowski (MM)**.
  Row 3 "Klikalne makiety (4h)" covers all mockups. Sum row **162** (still holds static values from before the 5 new tasks had hours).
- `Backend` / `Frontend` layout: rows 1–3 headers, data from row 4, sum row at the bottom.
  A = phase, B = package (no codes; the same name may appear in several phases), C = task (same name as in
  `WBS - Czysty`), **J = assignee** (PW / GG / PE / MM) per task, K–N = hours,
  G4:H8 = team's `COUNTIF` summary of tasks per person (range must cover all data rows).
  Assignment is per task, so a package may have several people. Shared work (repo, structure, README,
  Next.js + Symfony on one URL) lives in `Backend`, package "Wspólne". Frontend styling: **Bootstrap** (not Tailwind).
- **Rule: `Backend` + `Frontend` = exactly the tasks of `WBS - Czysty`** (each once, same hours, same phase).
  When `WBS - Czysty` changes, add/remove/rename the tasks in `Backend` / `Frontend` and copy K–N by task
  name (disambiguate duplicates such as "walidacja danych" by branch). Keep J, G4:H8 and labels — they are
  the team's. Then check that Backend + Frontend totals = `WBS - Czysty`.
- Hours only on tasks (leaves); packages and branches have no subtotals.
- **Estimation is closed** — lecturer's note in `WBS`!O3 says not to fill it any more. Don't invent hours;
  new tasks stay empty until the team decides. Their empty K–N cells have a **red background** (= missing
  hours, in all three sheets); remove the fill once hours are entered. (Red *font* in legacy `WBS` = out of scope.)
- **Never run `tools/wbs_build.py`, and never copy `../WBS_SAMOZAMYKACZ_2026.xlsx` over the file** — both
  would erase the assignments and the current structure. Back up the file before any scripted edit; load it
  with `openpyxl.load_workbook(..., rich_text=True)` so the red "SAMOZAMYKACZ" title run survives.

## Dev environment (Docker)
- Host has no PHP/Composer. Everything runs in the `php` service (root `compose.yaml`,
  image `docker/php/Dockerfile`: PHP 8.4 CLI + intl/zip/opcache, Composer, Symfony CLI),
  `./backend` mounted at `/app`, runs as non-root user `dev` (UID/GID 1000), server on :8000.
- Start/stop: `scripts/backend.sh [start|stop|logs|shell]` (also composer install, JWT keypair in
  `backend/config/jwt/` if missing — per machine, gitignored, passphrase in `backend/.env.local` — and migrations),
  `scripts/frontend.sh [...]` (service `frontend`, `node:24-alpine`, compose profile `frontend`,
  `./frontend` → `/app`, `npm install && npm run dev`; refuses to start if `frontend/package.json`
  is missing; also starts `php`). Single URL: Next.js `rewrites` proxy `/api/*` → `BACKEND_INTERNAL_URL`
  (`http://php:8000` in compose); Symfony trusts forwarded headers from private ranges. Ports: `BACKEND_PORT` (8000), `FRONTEND_PORT` (3000; 3000 is taken on PW's machine).
- Run commands as `docker compose exec php <cmd>` (or `docker compose run --rm --no-deps php <cmd>`
  when the server isn't up): `composer ...`, `bin/console ...`, `bin/phpunit`.
- Add/remove packages only with `composer require/remove` in the container (Flex recipes, lock files).
- Dev data: `bin/console doctrine:fixtures:load -n` (`src/DataFixtures/AppFixtures.php`, purges the DB;
  accounts `demo@` / `drugi@samozamykacz.local`, password `Demo1234!`).
- Backend is an API (API Platform + `nelmio/cors-bundle`, CORS allows `localhost:*`); no mailer,
  notifier or messenger; no Twig front-end (Twig kept only for API Platform's docs UI).
- `backend/AGENTS.md` is the Symfony recipe's guide for agents working inside `backend/`.

## Git conventions
- Remote: `origin` → `https://github.com/PeWuPL/AI-Fitness-Tracker.git`.
- Branch name: `<INITIALS>_<TYPE>_<description>`, e.g. `PW_FT_activity-form`, `PW_BF_chart-zoom`,
  `PW_DOC_srs-wbs-planning`. TYPE: `FT` feature, `BF` bugfix, `DOC` docs, `REF` refactor,
  `CH` chore/config, `TST` tests. Description in kebab-case. Initials of the author (e.g. PW).
- Commit messages: **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`,
  `test:`, optional scope, e.g. `docs(srs): add sorting requirements`).
- Don't commit directly to `main`; push the branch and merge via PR.

## Status / where we left off
- SRS .docx has sections 1–7 filled (functional reqs 3.1–3.12, UI-1…UI-13, interfaces, quality, i18n);
  still empty: 1.4, 4.1 data model, 8, glossary (Suplement A), Suplement B. Out-of-scope items still to
  be removed from the .docx (OPEN_ISSUES item 7).
- WBS (2026-12-08): `WBS - Czysty` computed task sums PW 76.5 / GG 55.25 / PE 97 / MM 89.5 h = Backend (32.5/22.75/38/32) + Frontend (44/32.5/59/57.5);
  bottom `suma` rows still carry static pre-update numbers (`73 / 53 / 92.5 / 86.5`). All 5 previously unestimated tasks now have hours;
  only 1 task lacks an assignee in the sheet (*Połączenie Next.js i Symfony na jednym URL*, done in PR #16).
  Record KM2 package was reassigned from PW to GG (PR #23 open); O mnie and Dostępność sit in phase Rozszerzone.
- Next likely steps: resolve `docs/OPEN_ISSUES.md` (esp. item 5), finish KM2 (PR #22–#23 + PW Backend/Frontend + PE Frontend/RODO), then KM3.
