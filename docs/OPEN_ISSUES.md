# Otwarte kwestie i niespójności

Stan: SRS z .docx i `estimates/WBS_SAMOZAMYKACZ_2026.xlsx` z arkuszami `WBS - Czysty` (główny), `Backend`, `Frontend` (2026-11-30).

## SRS — niespójności wewnętrzne
1. **Wersja angielska:** 2.3 — „opcjonalne rozszerzenie”; WF-12.16 i WIL-1 — wymóg PL + EN. Ustalić jedno.
   WF-12.16 lepiej pasuje do sekcji 7 niż do dostępności.
2. **WF-12.17 powtarza WF-12.10** (oznaczenia wykresów nie tylko kolorem). Usunąć jedno.
3. **Strefa czasowa:** WIL-2 — polska strefa; oryginalny WBS miał „daty w UTC, konwersja do strefy użytkownika”
   (czerwone — nie ma go w pakietach). Ustalić podejście.
4. **Puste sekcje .docx:** tabela wersji (szablon 0.1.0/2022), 1.4 Odwołania, 4.1 Model danych, 8, Suplement A
   (słownik — propozycja w `SRS.md`), Suplement B (storytelling/makiety).

## SRS vs pakiety WBS (`Backend` / `Frontend`)
5. **Wymagania SRS bez zadań w pakietach** (zadania były czerwone/przekreślone, więc wypadły):
   - cele treningowe (WF-9.4–9.6),
   - karta statystyk i konfiguracja kart (WF-5.2–5.4), zapamiętanie sortowania (WF-6.6),
   - tryb wysokiego kontrastu (WF-12.8), tabela danych wykresu (WF-12.5), ostrzeżenie przed wygaśnięciem sesji (WF-12.14),
   - przewijanie kart przyciskami (WF-12.6), skalowanie tekstu 200% (WF-12.9).

   Wstążkę (WF-3.x) pokrywa zadanie „layout aplikacji i wstążka nawigacji”.
   Do decyzji: dopisać zadania do pakietów albo wyciąć wymagania z SRS.
6. **Brak zadań testów.** Wdrożenie i CI/CD nie są potrzebne (projekt lokalny).
7. **Usunąć z .docx punkty poza zakresem** (przekreślone w `SRS.md`): WF-1.2, WF-10.2, WF-10.5, UI-2.1.5 (nieaktywne
    konto), UI-3.2, UI-11.2.2–11.2.5, UI-11.3.2–11.3.4, aktywacja w IP-2, IP-7 (SMTP), IK-5, usuwanie konta w 4.3 i 2.2.
8. **Skutki pracy lokalnej do potwierdzenia w SRS:** OG-5 (dane w UE), IK-1 (HTTPS), atrybut `Secure` ciasteczek (IK-3)
    — przy uruchomieniu lokalnym bez HTTPS nie mają zastosowania albo wymagają doprecyzowania.
    Od 2026-12-02 frontend i API działają pod jednym originem (proxy `/api` w Next.js), co upraszcza SameSite/`Secure`.
9. **Zadania bez osoby (kolumna J):** po aktualizacji arkusza (2026-12-08) bez wykonawcy pozostało już tylko 1 zadanie:
   „Połączenie Next.js i Symfony na jednym URL (wspólne)” (zrealizowane w PR #16). Pozostałe wcześniej nieprzypisane zadania
   zostały przypisane: RODO KM2, tłumaczenia API i `prefers-reduced-motion` → PE, minimalizacja danych → MM,
   wykresy wielozmienne → PW, DTO i tłumaczenia frontendu → PW.
10. **Nierówne obciążenie** (stan z arkusza 2026-12-08, po przepisaniu pakietu Record KM2 na GG): PW 30,3 h (36 zadań),
    MM 20,8 h (26 zadań), PE 16,9 h (17 zadań), GG 10,8 h (12 zadań), nieprzypisane 0,8 h (1 zadanie).
    Przejęcie pakietu Record przez GG częściowo odciążyło PW, ale PW nadal ma największe obciążenie (szczególnie w KM3).
13. **Nowe zadania (2026-11-30) i rozszerzony zakres:** godziny dla wszystkich 5 nowych zadań (Połączenie Next.js i Symfony na jednym URL,
    Mechanizm tłumaczeń po stronie API i frontendu, Obiekty DTO w Next.js, Wykresy uwzględniające więcej niż jedną zmienną)
    zostały już wpisane w arkuszach (2026-12-08); w arkuszu pozostaje ewentualne odświeżenie statycznego wiersza `suma`.
    Otwarta pozostaje kwestia rozszerzonego zakresu przy starych godzinach dla 3 zadań: edycja pomiarów na liście,
    agregacja dla wielu zmiennych, komponent wykresu.

14. **Makiety — otwarte po decyzjach z 2026-11-30** (`DESIGN.md`):
    - nazwy ekranów: makiety „AKTYWNOŚĆ” / „MIERZ AKT.”, SRS „Menu główne” / „Mierzenie aktywności” (R-10),
    - jaka miara jest na wykresie dnia i kartach (dawniej „wartość”, WF-4.1, UI-5.1.2),
    - działanie przycisków paska akcji wpisu (WF-6.12),
    - makieta formy ćwiczenia nie ma typu wykresu (WF-8.1); brak makiet ekranów MK-9.
15. **Zmiany 2026-11-30 do przeniesienia do .docx** (oznaczone w `SRS.md` „zmiana 2026-11-30”), razem z punktem 7.
16. **Skutki zmian modelu danych w WBS:** (encje, migracja i fixtures zaktualizowane 2026-11-30)
    - WBS (`WBS - Czysty`): nazwy zadań „Aktywność (data, wartość, … notatka …)” i „Forma ćwiczenia (nazwa, jednostka, …)”
      są nieaktualne; nowe pola i elementy (stoper, mapa zastępcza, pasek akcji, kcal/1000 kroków) nie mają zadań.
17. **Wiek, waga, wzrost (WF-10.1, UI-11.1.2–4):** pola opcjonalne, dziś nieużywane w obliczeniach (kalorie ręcznie, pkt 11).
    Zespół potwierdza zostawienie albo usuwa je z SRS i z `User` (osobny PR z migracją). Zasada minimalizacji danych: `SRS.md` 4.3.

## Ogólne
11. **Kalorie:** przyjęto ręczne wpisywanie. Alternatywa: szacowanie z formy, czasu i wagi z profilu (nowe wymaganie).
12. Terminy faz (Przygotowanie / Podstawowe / Rozszerzone) od prowadzącego.

## Rozwiązane (2026-11-26)
- Liczniki zadań `Backend` / `Frontend`!H5:H8 obejmują wszystkie wiersze danych (2026-11-30).
- Przydział osób do zadań wpisany w arkuszach `Backend` / `Frontend` (kolumna J).
- **Poza zakresem (decyzja zespołu):** e-mail aktywacyjny, zmiana hasła, usunięcie konta. Projekt działa lokalnie,
  bez wdrożenia — brak SMTP i wysyłki e-maili.
- Administrator usunięty z SRS (klasy: UŻ-1 niezalogowany, UŻ-2 zarejestrowany) — zgodne z WBS (`ROLE_USER`).
- Cele treningowe opisane w SRS (WF-9.4–9.6, UI-10.2) — ale patrz punkt 5.
- Filtrowanie historii ma osobną sekcję 3.11; podwójne „Home → filtrowanie listy aktywności” wypadło z pakietów.
- Reset hasła: wypadł z pakietów (zgodnie z IK-5). Zostaje tylko w oryginalnym arkuszu `WBS`.
- Pozostałości w arkuszu (dawne wiersze 256–285) usunięte; skład zespołu wpisany w K2:N2.
- **Makiety vs SRS (2026-11-30):** R-1–R-9 rozstrzygnięte — stoper i mapa kosmetyczne (bez GPS), nowe miary aktywności,
  usunięte „wartość”, „notatka” i jednostka formy, O mnie = informacje o koncie, blokada po 5 próbach, reguły hasła
  i zakresy pól z makiet kosmetyczne. Szczegóły: `DESIGN.md`, sekcja „Decyzje”.
