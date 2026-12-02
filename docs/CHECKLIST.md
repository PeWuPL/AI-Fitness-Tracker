# Checklisty faz (kamieni milowych)

Kamienie milowe to 3 fazy z `WBS - Czysty`: **Przygotowanie aplikacji**, **Podstawowe funkcjonalności**,
**Rozszerzone funkcjonalności** (zastąpiły dawne M1–M7). Osoby wg kolumny J arkuszy `Backend` / `Frontend`.
`[x]` = potwierdzone w repo (stan 2026-12-02), reszta do zaznaczenia przez zespół.
„(nowe)” = zadanie bez godzin i osoby.

## Faza 1: Przygotowanie aplikacji

### Backend
- [x] Repozytorium GitHub, struktura projektu, README (PW)
- [ ] Połączenie Next.js i Symfony na jednym URL (nowe)
- [x] Symfony i Doctrine ORM, konfiguracja bazy SQLite (MM)
- [x] Instalacja API Platform (MM)
- [ ] Uwierzytelnianie JWT — brak pakietu, zapora `main` pusta (MM)
- [x] CORS (PW)
- [ ] Mechanizm tłumaczeń po stronie API (nowe)
- [x] Encja Użytkownik, migracje (MM)
- [ ] Kaskadowe usuwanie, unikalność e-maila/nazwy formy, walidacja Assert (MM) — sprawdzić w encjach
- [ ] DTO i grupy serializacji — ukrycie hasha hasła (PW)
- [x] Encja formy ćwiczenia (PW), encja aktywności (MM)
- [ ] Minimalizacja zbieranych danych (nowe)

### Frontend
- [ ] Klikalne makiety 4h (bez osoby; są tylko PNG w `docs/`)
- [x] Projekt Next.js, TypeScript (GG; branch `GG_FT_nextjs-init`, brak PR)
- [ ] Style — Bootstrap (GG)
- [ ] Chart.js + zoom (GG)
- [ ] ESLint / Prettier — jest ESLint, brak Prettiera (GG)
- [ ] Obiekty DTO w Next.js (nowe)
- [ ] Mechanizm tłumaczeń po stronie frontendu (nowe)
- [ ] Klient API z adresem z `.env` (GG), formaty dat i liczb pl-PL (PE)
- [ ] Strona główna, polityka prywatności, akceptacja ciasteczek (PE)

### Organizacyjne
- [ ] Merge `GG_FT_nextjs-init` do `main`

## Faza 2: Podstawowe funkcjonalności aplikacji

### Backend
- [ ] Hashowanie haseł, polityka siły hasła (MM)
- [ ] Klucze JWT RS256, token w ciasteczku httpOnly/Secure/SameSite (MM)
- [ ] Role ROLE_USER, Voters — dostęp tylko do własnych zasobów (MM)
- [ ] Endpointy: rejestracja, logowanie, wylogowanie (MM)
- [ ] Walidacja wejścia, globalna obsługa wyjątków (PW)
- [ ] CRUD formy ćwiczeń — jest tylko odczyt (PW)
- [ ] CRUD aktywności — jest tylko odczyt (MM)
- [x] Filtrowanie po zakresie dat i formie, sortowanie po dacie/krokach/kaloriach (MM)
- [ ] Agregacja danych do wykresu dzień/tydzień/miesiąc, także wiele zmiennych (MM)
- [ ] Ochrona CSRF dla ciasteczek (bez osoby)
- [ ] Brak ujawniania szczegółów błędów (bez osoby)

### Frontend
- [ ] Layout i wstążka nawigacji (GG)
- [ ] Toasty i potwierdzenia, stany ładowania i puste stany (PE)
- [ ] Komponent wykresu pojedynczej zmiennej (PE)
- [ ] Ochrona tras, przekierowanie po wygaśnięciu sesji, kontekst użytkownika (PE)
- [ ] Rejestracja, walidacja, logowanie, wylogowanie, blokada po próbach (GG)
- [ ] Formy ćwiczeń: dodawanie, edycja, usuwanie (PE)
- [ ] Record: formularz, pola kroki i kalorie, walidacja, zapis (PW)
- [ ] Szczegóły aktywności: podgląd, edycja, usuwanie (PW)
- [ ] Lista aktywności i sortowanie (PW)
- [ ] Filtry: zakres dat, forma, łączenie, czyszczenie, komunikat o braku wyników (PW)

## Faza 3: Rozszerzone funkcjonalności aplikacji

### Backend
- [ ] Zapytania agregujące SUM/AVG/MAX/COUNT (MM)
- [ ] Profil użytkownika w API (MM)

### Frontend
- [ ] Przewijanie i przybliżanie wykresów (PW)
- [ ] Wykresy z wieloma zmiennymi (nowe)
- [ ] O mnie: podsumowanie okresowe, zmiana okresu (PW)
- [ ] O mnie: edycja profilu, wybór ulubionej aktywności (PW)
- [ ] Dostępność: ARIA i semantyczny HTML, klawiatura i fokus, „Przejdź do treści” (PE)
- [ ] Ograniczenie animacji `prefers-reduced-motion` (bez osoby)
- [ ] Duże pola dotykowe 44×44 px (GG)

## Do rozstrzygnięcia
- Terminy faz od prowadzącego (`OPEN_ISSUES.md` pkt 12).
- Zadania bez osoby i godzin — szacowanie zamknięte, decyduje zespół.
