# Checklista kamieni milowych

Kamienie milowe = fazy arkuszy `Backend` i `Frontend` (razem dają `WBS - Czysty`): 3 fazy × 2 strony = 6 kamieni.
Zadania i osoby (kolumna J) dokładnie wg arkuszy `Backend` / `Frontend` (`docs/estimates/WBS_SAMOZAMYKACZ_2026.xlsx`).
`[x]` = potwierdzone w repo (stan 2026-12-02), reszta do zaznaczenia przez zespół.
Zadanie bez osoby: „bez osoby”; bez godzin (czerwone tło): „bez godzin”.


## Backend — Przygotowanie aplikacji

**Wspólne: repozytorium, struktura, README**

- [x] Utworzenie repozytorium github (PW)
- [x] Przygotowanie struktury projektu (backend + frontend) (PW)
- [x] README – instrukcja uruchomienia (PW)
- [x] Połączenie Next.js i Symfony na jednym URL (wspólne) (bez osoby) (bez godzin)

**Konfiguracja Symfony**

- [x] Konfiguracja Symfony i Doctrine ORM (MM)
- [x] Konfiguracja bazy danych (MM)
- [x] Instalacja API Platform (MM)
- [x] Konfiguracja uwierzytelniania JWT (MM)
- [x] Konfiguracja CORS (PW)
- [x] Mechanizm tłumaczeń po stronie API (Symfony) (bez osoby) (bez godzin)

**Model danych i migracje**

- [x] Użytkownik (e-mail, hash hasła, role, status, data rejestracji) (MM)
- [x] kaskadowe usuwanie aktywności z formą i kontem (MM)
- [x] unikalność e-maila i nazwy formy w obrębie użytkownika (MM)
- [x] walidacja na poziomie encji (Assert) (MM)
- [x] Migracje bazy danych (Doctrine Migrations) (MM)

**Warstwa techniczna API**

- [x] DTO i grupy serializacji (ukrycie hasha hasła) (PW)

**Formy ćwiczeń: encja i CRUD**

- [x] Forma ćwiczenia (nazwa, jednostka, typ wykresu, właściciel) (PW)

**Aktywności: encja i CRUD**

- [x] Aktywność (data, wartość, kroki, spalone kalorie, notatka, forma, użytkownik) (MM)

**Ochrona aplikacji i RODO**

- [x] minimalizacja zbieranych danych (bez osoby)

## Backend — Podstawowe funkcjonalności aplikacji

**Bezpieczeństwo konta: hasła, tokeny, autoryzacja**

- [x] hashowanie haseł (Argon2id / bcrypt – PasswordHasher) (MM)
- [x] polityka siły hasła (min. 8 znaków) (MM)
- [x] generowanie kluczy JWT (RS256) (MM)
- [x] przechowywanie tokenu w ciasteczku httpOnly, Secure, SameSite (MM) — bez flagi Secure lokalnie (OPEN_ISSUES pkt 8)
- [x] role ROLE_USER (MM)
- [x] Voters – dostęp tylko do własnych zasobów (MM)

**Endpointy uwierzytelniania**

- [x] endpoint rejestracji (MM)
- [x] endpoint logowania (wydanie tokenu JWT) (MM)
- [x] endpoint wylogowania (MM)

**Warstwa techniczna API**

- [ ] walidacja danych wejściowych (Validator) (PW)
- [ ] globalna obsługa wyjątków (PW)

**Formy ćwiczeń: encja i CRUD**

- [ ] Formy ćwiczeń (CRUD) (PW)

**Aktywności: encja i CRUD**

- [x] CRUD (MM)

**Aktywności: filtrowanie, sortowanie, statystyki**

- [x] filtrowanie po zakresie dat i formie (MM)
- [x] sortowanie po dacie, krokach i spalonych kaloriach (rosnąco/malejąco) (MM)
- [ ] agregacja danych do wykresu (dzień/tydzień/miesiąc), także dla wielu zmiennych (MM) — jedna zmienna gotowa (`GET /api/activity_chart`), wiele zmiennych: KM3

**Ochrona aplikacji i RODO**

- [ ] ochrona CSRF dla ciasteczek (SameSite + token) (bez osoby)
- [ ] brak ujawniania szczegółów błędów na produkcji (bez osoby)

## Backend — Rozszerzone funkcjonalności aplikacji

**Aktywności: statystyki i podsumowania okresowe**

- [ ] zapytania agregujące (SUM, AVG, MAX, COUNT) (MM)

**Profil użytkownika (API)**

- [ ] Profil użytkownika (MM)

## Frontend — Przygotowanie aplikacji

**Makiety**

- [x] Klikalne makiety (4h) (PE)

**Konfiguracja Next.js**

- [x] Utworzenie projektu Next.js (TypeScript) (GG)
- [x] Konfiguracja stylów (np. Bootstrap) (PW)
- [x] Instalacja biblioteki wykresów (Chart.js + zoom) (PW)
- [x] Konfiguracja ESLint / Prettier (PW)
- [x] Obiekty DTO w Next.js (TypeScript) (PW) (bez godzin)
- [x] Mechanizm tłumaczeń po stronie frontendu (Next.js) (PW) (bez godzin)

**Klient API, layout i komponenty wspólne**

- [x] klient API (fetch / axios) z bazowym adresem z .env (PW)
- [x] obsługa formatów dat i liczb (locale pl-PL) (PW)

**Strony publiczne**

- [x] Strona główna (PW)
- [x] Strona polityki prywatności (PW)
- [x] Akceptacja ciasteczek (PW)

## Frontend — Podstawowe funkcjonalności aplikacji

**Klient API, layout i komponenty wspólne**

- [ ] layout aplikacji i wstążka nawigacji (GG)
- [ ] komunikaty (toast) i potwierdzenia (PE)
- [ ] stany ładowania i puste stany (PE)

**Komponent wykresu**

- [ ] komponent wykresu i wyświetlanie wykresu pojedynczej zmiennej (konfigurowalny typ) (PE)

**Sesja i routing**

- [ ] ochrona tras (middleware Next.js) (PE)
- [ ] przekierowanie po wygaśnięciu sesji (PE)
- [ ] kontekst zalogowanego użytkownika (PE)

**Rejestracja i logowanie**

- [ ] formularz rejestracji (GG)
- [ ] walidacja danych (GG)
- [ ] logowanie (GG)
- [ ] wylogowanie (GG)
- [ ] blokada po nieudanych próbach (GG)

**Formy ćwiczeń**

- [ ] dodawanie formy (PE)
- [ ] edycja formy (PE)
- [ ] usuwanie formy (PE)

**Record (formularz aktywności)**

- [ ] formularz aktywności (PW)
- [ ] pola kroki i spalone kalorie (PW)
- [ ] walidacja danych (PW)
- [ ] zapis aktywności (PW)

**Szczegóły aktywności**

- [ ] podgląd aktywności (PW)
- [ ] edycja pomiarów bezpośrednio na liście (PW)
- [ ] usuwanie aktywności (PW)

**Home: wykresy i lista aktywności**

- [ ] lista aktywności (PW)
- [ ] sortowanie listy (data, kroki, kalorie) (PW)

**Filtry historii**

- [ ] Wybór zakresu dat (PW)
- [ ] Wybór formy ćwiczenia (PW)
- [ ] Jednoczesne zastosowanie filtrów daty i formy ćwiczenia (PW)
- [ ] Czyszczenie zastosowanych filtrów (PW)
- [ ] Wyświetlenie komunikatu przy braku wyników (PW)

## Frontend — Rozszerzone funkcjonalności aplikacji

**Home: wykresy i lista aktywności**

- [ ] przewijanie wykresów (PW)
- [ ] przybliżanie wykresów (PW)
- [ ] Wykresy uwzględniające więcej niż jedną zmienną (bez osoby) (bez godzin)

**O mnie: podsumowanie okresowe**

- [ ] podsumowanie okresowe (PW)
- [ ] zmiana okresu (PW)

**O mnie: profil i ustawienia**

- [ ] edycja profilu (PW)
- [ ] wybór ulubionej aktywności (PW)

**Dostępność: ARIA i obsługa klawiatury**

- [ ] Dostępność komponentów (ARIA, semantyczny HTML) (PE)
- [ ] obsługa klawiatury i kolejność fokusu (PE)
- [ ] link „Przejdź do treści” (PE)

**Dostępność: ruch i dotyk**

- [ ] ograniczenie animacji (prefers-reduced-motion) (bez osoby)
- [ ] duże pola dotykowe (min. 44×44 px) (GG)

## Uwagi
- Backend: JWT skonfigurowany (klucze lokalne, `backend/.env.local.example`), endpointy i wymóg logowania w M2; CRUD formy i aktywności ma na razie tylko odczyt.
- Makiety: w `docs/` są tylko PNG, brak klikalnych makiet.
- Frontend, faza Przygotowanie: wszystko zrobione na gałęzi `PW_CH_bootstrap-setup` (jeszcze bez PR, stąd `[x]` przed merge):
  Bootstrap, Prettier, Chart.js + zoom, klient API (axios), DTO, formaty pl-PL, tłumaczenia, strony publiczne, baner cookie.
  Klikalne makiety: statyczny HTML w `docs/makiety/` (przypisane PE w arkuszu, wykonał PW).
- Przydział M1 frontendu (2026-12-02, wg zrzutu arkusza `Frontend`): PW — wszystko poza inicjalizacją Next.js (GG) i klikalnymi
  makietami (PE). `docs/estimates/WBS_SAMOZAMYKACZ_2026.xlsx` w repo ma jeszcze stare przypisania — do zaktualizowania.
- Terminy kamieni od prowadzącego: `OPEN_ISSUES.md` pkt 12.
