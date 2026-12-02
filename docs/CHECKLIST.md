# Checklisty kamieni milowych (M1–M7)

Kamienie M1–M7 pochodzą z pierwotnego WBS; od 2026-11-30 arkusz ma 3 fazy (Przygotowanie / Podstawowe /
Rozszerzone). Poniżej zadania z `WBS - Czysty` pogrupowane wg dawnych kamieni, żeby dało się śledzić postęp.
Osoby wg kolumny J arkusza `Backend` / `Frontend`. `[x]` = potwierdzone w repo (stan 2026-12-02),
reszta do zaznaczenia przez zespół. „(nowe)” = zadanie bez godzin i osoby.

## M1 Konfiguracja projektu (faza: Przygotowanie)
- [x] Repozytorium GitHub (PW)
- [x] Struktura projektu: backend + frontend (PW)
- [x] README — instrukcja uruchomienia (PW)
- [ ] Połączenie Next.js i Symfony na jednym URL (nowe)
- [x] Symfony i Doctrine ORM (MM)
- [x] Konfiguracja bazy danych, SQLite (MM)
- [x] Instalacja API Platform (MM)
- [ ] Uwierzytelnianie JWT — brak pakietu, zapora `main` pusta (MM)
- [x] CORS (PW)
- [ ] Mechanizm tłumaczeń po stronie API (nowe)
- [ ] Klikalne makiety 4h (bez osoby; są tylko PNG w `docs/`)
- [x] Projekt Next.js, TypeScript (GG; branch `GG_FT_nextjs-init`, brak PR)
- [ ] Style — Bootstrap (GG)
- [ ] Biblioteka wykresów, Chart.js + zoom (GG)
- [ ] ESLint / Prettier — jest ESLint, brak Prettiera (GG)
- [ ] Obiekty DTO w Next.js (nowe)
- [ ] Mechanizm tłumaczeń po stronie frontendu (nowe)
- [ ] Merge `GG_FT_nextjs-init` do `main`

## M2 Logowanie i konto (Przygotowanie + Podstawowe)
Backend
- [x] Encje: Użytkownik, migracje (MM)
- [ ] Kaskadowe usuwanie, unikalność e-maila/nazwy formy, walidacja Assert (MM) — sprawdzić w encjach
- [ ] Hashowanie haseł, polityka siły hasła, klucze JWT RS256 (MM)
- [ ] Token w ciasteczku httpOnly/Secure/SameSite, role ROLE_USER (MM)
- [ ] Voters — dostęp tylko do własnych zasobów (MM)
- [ ] Endpointy: rejestracja, logowanie, wylogowanie (MM)
- [ ] DTO i grupy serializacji — ukrycie hasha (PW)
- [ ] Walidacja wejścia, globalna obsługa wyjątków (PW)

Frontend
- [ ] Klient API z adresem z `.env` (GG), formaty dat i liczb pl-PL (PE)
- [ ] Layout i wstążka nawigacji (GG), toasty, stany ładowania (PE)
- [ ] Komponent wykresu (PE)
- [ ] Ochrona tras, przekierowanie po wygaśnięciu sesji, kontekst użytkownika (PE)
- [ ] Rejestracja, walidacja, logowanie, wylogowanie, blokada po próbach (GG)

## M3 Strony publiczne (Przygotowanie)
- [ ] Strona główna (PE)
- [ ] Polityka prywatności (PE)
- [ ] Akceptacja ciasteczek (PE)

## M4 Formy ćwiczeń i aktywności (Przygotowanie + Podstawowe)
- [x] Encja formy ćwiczenia (PW), encja aktywności (MM)
- [ ] CRUD formy ćwiczeń — jest tylko odczyt (PW)
- [ ] CRUD aktywności — jest tylko odczyt (MM)
- [ ] Frontend formy: dodawanie, edycja, usuwanie (PE)
- [ ] Record: formularz, pola kroki i kalorie, walidacja, zapis (PW)
- [ ] Szczegóły aktywności: podgląd, edycja, usuwanie (PW)

## M5 Home i historia (Podstawowe + Rozszerzone)
- [x] Filtrowanie po zakresie dat i formie (MM) — `GET /api/activities`
- [x] Sortowanie po dacie, krokach, kaloriach (MM)
- [ ] Agregacja danych do wykresu dzień/tydzień/miesiąc (MM)
- [ ] Lista aktywności i sortowanie (PW)
- [ ] Filtry: zakres dat, forma, łączenie, czyszczenie, komunikat o braku wyników (PW)
- [ ] Przewijanie i przybliżanie wykresów (PW)
- [ ] Wykresy z wieloma zmiennymi (nowe)

## M6 O mnie (Rozszerzone)
- [ ] Zapytania agregujące SUM/AVG/MAX/COUNT (MM)
- [ ] Profil użytkownika w API (MM)
- [ ] Podsumowanie okresowe, zmiana okresu (PW)
- [ ] Edycja profilu, wybór ulubionej aktywności (PW)

## M7 Dostępność i bezpieczeństwo (Przygotowanie/Podstawowe/Rozszerzone)
- [ ] Minimalizacja zbieranych danych (nowe)
- [ ] Ochrona CSRF dla ciasteczek (bez osoby)
- [ ] Brak ujawniania szczegółów błędów (bez osoby)
- [ ] ARIA i semantyczny HTML, klawiatura i fokus, „Przejdź do treści” (PE)
- [ ] Ograniczenie animacji `prefers-reduced-motion` (bez osoby)
- [ ] Duże pola dotykowe 44×44 px (GG)

## Do rozstrzygnięcia
- Terminy kamieni/faz od prowadzącego (`OPEN_ISSUES.md` pkt 12).
- Zadania bez osoby i godzin — szacowanie zamknięte, decyduje zespół.
