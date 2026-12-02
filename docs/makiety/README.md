# Klikalne makiety

Statyczny HTML (bez budowania): otwórz `index.html` w przeglądarce. Ekrany z `docs/DESIGN.md` (MK-0…MK-8)
połączone linkami; styl z `frontend/src/styles/theme.scss` skompilowany do `theme.css`.

Ekrany: Home, Record (przed startem i w trakcie), O mnie, Szczegóły aktywności, Dodaj aktywność, Formy ćwiczeń,
Logowanie, Rejestracja. Dane przykładowe, brak logiki. Stoper i mapa są kosmetyczne (bez GPS).

Odświeżenie `theme.css`: w `frontend/` `npx sass --no-source-map --style=compressed --load-path=node_modules src/styles/theme.scss ../docs/makiety/theme.css`.
