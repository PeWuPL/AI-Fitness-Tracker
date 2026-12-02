# WBS i szacowanie (metoda Delphi)

Plik: `estimates/WBS_SAMOZAMYKACZ_2026.xlsx`. Zespół edytuje **bezpośrednio ten plik** (przydział osób,
struktura zadań). Plik `../WBS_SAMOZAMYKACZ_2026.xlsx` poza repo jest nieaktualny.
Ten dokument jest tylko podsumowaniem — wiążący jest arkusz. Poprzednie wersje są w historii gita.

> **Szacowanie zamknięte.** Notatka prowadzącego (WBS!O3): „proszę już tego nie uzupełniać tylko skupić się
> na dalszych krokach. A.Karczmarczyk”.

## Arkusze
| Arkusz | Zawartość |
|---|---|
| `WBS - Czysty` | **Arkusz główny** (od 2026-11-30): drzewo zadań w zakresie, 3 fazy, godziny. |
| `Backend` | Zadania z `WBS - Czysty` po stronie backendu (Symfony) + zadania wspólne, z przydziałem osób. |
| `Frontend` | Zadania z `WBS - Czysty` po stronie frontendu (Next.js) + makiety, z przydziałem osób. |
| `WBS` | **Archiwalny** — pierwotne drzewo z szacunkami (z zadaniami poza zakresem). Nie edytujemy. |

`Backend` + `Frontend` = dokładnie zadania z `WBS - Czysty` (każde raz, te same godziny).
Po zmianie w `WBS - Czysty` trzeba ją przenieść do `Backend` / `Frontend`.

## Układ arkusza `WBS - Czysty`
| Kolumna / wiersz | Zawartość |
|---|---|
| A | faza: „Przygotowanie aplikacji” (3), „Podstawowe funkcjonalności aplikacji” (55), „Rozszerzone funkcjonalności aplikacji” (135) |
| B–E | poziomy drzewa (B = poziom 1) |
| K / L / M / N | Patryk Woźnicki (PW) / Gracjan Grzeszczak (GG) / Paweł Ewald (PE) / Michał Marcinkowski (MM) |
| wiersz 3 | „Klikalne makiety (4h)” — wszystkie makiety łącznie |
| wiersz 145 | suma `=SUM(K3:K144)` |

## Arkusze `Backend` i `Frontend`
| Kolumna / wiersz | Zawartość |
|---|---|
| wiersze 1–3 | nagłówki; dane od wiersza 4, suma na dole arkusza |
| A | faza (jak w `WBS - Czysty`) |
| B | pakiet pracy (bez kodów; ta sama nazwa może wystąpić w kilku fazach) |
| C | zadanie (nazwa jak w `WBS - Czysty`) |
| G4:H8 | podsumowanie: liczba zadań na osobę (`COUNTIF` po kolumnie J) |
| **J** | **osoba wykonująca zadanie** (PW / GG / PE / MM) |
| K–N | godziny (szacunki czterech osób) |

- Przydział jest **na poziomie zadania** — pakiet może mieć kilka osób.
- Godziny tylko przy zadaniach; pakiety bez sum częściowych.

## Pakiety i przydział
| Faza | Pakiet | Kto | śr. h* |
|---|---|---|---|
| Przygotowanie | B: Wspólne: repozytorium, struktura, README | PW (1 zadanie bez osoby) | 2,6 |
| Przygotowanie | B: Konfiguracja Symfony | MM (CORS: PW; 1 zadanie bez osoby) | 3,8 |
| Przygotowanie | B: Model danych i migracje | MM | 3,3 |
| Przygotowanie | B: Warstwa techniczna API | PW | 1,1 |
| Przygotowanie | B: Formy ćwiczeń: encja i CRUD | PW | 0,6 |
| Przygotowanie | B: Aktywności: encja i CRUD | MM | 0,7 |
| Przygotowanie | B: Ochrona aplikacji i RODO | **nieprzypisane** | 0,9 |
| Przygotowanie | F: Makiety | PE | 4,0 |
| Przygotowanie | F: Konfiguracja Next.js (Bootstrap) | GG (inicjalizacja), PW (reszta) | 2,4 |
| Przygotowanie | F: Klient API, layout i komponenty wspólne | PW | 1,6 |
| Przygotowanie | F: Strony publiczne | PW | 3,4 |
| Podstawowe | B: Bezpieczeństwo konta: hasła, tokeny, autoryzacja | MM | 3,8 |
| Podstawowe | B: Endpointy uwierzytelniania | MM | 2,3 |
| Podstawowe | B: Warstwa techniczna API | PW | 1,7 |
| Podstawowe | B: Formy ćwiczeń: encja i CRUD | PW | 1,1 |
| Podstawowe | B: Aktywności: encja i CRUD | MM | 1,5 |
| Podstawowe | B: Aktywności: filtrowanie, sortowanie, statystyki | MM | 3,1 |
| Podstawowe | B: Ochrona aplikacji i RODO | **nieprzypisane** | 1,6 |
| Podstawowe | F: Klient API, layout i komponenty wspólne | GG, PE | 3,4 |
| Podstawowe | F: Komponent wykresu | PE | 1,6 |
| Podstawowe | F: Sesja i routing | PE | 2,3 |
| Podstawowe | F: Rejestracja i logowanie | GG | 4,3 |
| Podstawowe | F: Formy ćwiczeń | PE | 2,4 |
| Podstawowe | F: Record (formularz aktywności) | PW | 3,8 |
| Podstawowe | F: Szczegóły aktywności | PW | 2,8 |
| Podstawowe | F: Home: wykresy i lista aktywności | PW | 2,4 |
| Podstawowe | F: Filtry historii | PW | 3,4 |
| Rozszerzone | B: Aktywności: statystyki i podsumowania okresowe | MM | 0,9 |
| Rozszerzone | F: Home: wykresy i lista aktywności | PW (1 zadanie bez osoby) | 1,9 |
| Rozszerzone | B: Profil użytkownika (API) | MM | 1,0 |
| Rozszerzone | F: O mnie: podsumowanie okresowe | PW | 1,8 |
| Rozszerzone | F: O mnie: profil i ustawienia | PW | 1,6 |
| Rozszerzone | F: Dostępność: ARIA i obsługa klawiatury | PE | 1,9 |
| Rozszerzone | F: Dostępność: ruch i dotyk | GG (1 zadanie bez osoby) | 1,3 |

\* średnia z szacunków czterech osób — tylko orientacyjnie, nie ma jej w arkuszu.

**Nowe zadania bez godzin** (dodane 2026-11-30, szacowanie zamknięte — do decyzji zespołu):
Połączenie Next.js i Symfony na jednym URL, Mechanizm tłumaczeń po stronie API, Mechanizm tłumaczeń po stronie
frontendu, Obiekty DTO w Next.js, Wykresy uwzględniające więcej niż jedną zmienną. Bez osoby: tylko pierwsze, drugie
i ostatnie; tłumaczenia frontendu i DTO przejął PW (2026-12-02, zrzut arkusza).
W arkuszach ich puste komórki K–N mają **czerwone tło** (brak godzin) — po wpisaniu godzin tło usunąć.

**Zadania z rozszerzonym zakresem, godziny bez zmian:** „edycja pomiarów bezpośrednio na liście”,
„agregacja danych do wykresu … także dla wielu zmiennych”, „komponent wykresu i wyświetlanie wykresu pojedynczej zmiennej”.

## Obciążenie osób
_Stan sprzed przypisania M1 frontendu do PW (2026-12-02) — do przeliczenia po zapisaniu arkusza w repo._

| Osoba | Zadań | h wg własnego szacunku | h wg średniej |
|---|---|---|---|
| PW | 29 | 24,5 | 25,2 |
| MM | 25 | 21 | 19,8 |
| PE | 16 | 17,5 | 14,1 |
| GG | 12 | 7,5 | 9,9 |
| nieprzypisane | 10 (5 bez godzin) | — | 7,2 |

## Sumy godzin
| Arkusz | PW | GG | PE | MM |
|---|---|---|---|---|
| `WBS - Czysty` | 73 | 53 | 92,5 | 86,5 |
| `Backend` | 31 | 22 | 36 | 31 |
| `Frontend` | 42 | 31 | 56,5 | 55,5 |
| `WBS` (archiwalny) | 74 | 53 | 93 | 86,5 |

Backend + Frontend = `WBS - Czysty`. „O mnie” i „Dostępność” są w fazie Rozszerzonej (przywrócone 2026-11-30
po usunięciu w przesłanej wersji arkusza).

## Historia wersji arkusza
1. Wersja wygenerowana od zera (kamienie M1–M7, gałęzie testów, wdrożenia, CI/CD, administracji).
2. Wersja zespołu bez testów/wdrożenia/CI/CD/administracji; potem numerowany WBS od wiersza 221.
3. Struktura po funkcjonalnościach; godziny PW skrócone za pracę z AI (194,5 h, wcześniej 339,5 h).
4. Szacunki czterech osób (K–N), wspólny wiersz makiet; szacowanie zamknięte przez prowadzącego.
5. Arkusze `WBS (czysty)`, `Backend`, `Frontend` (pakiety pracy, kamienie M1–M7), generowane `tools/wbs_build.py`.
6. Edycja zespołu w repo: przydział osób (kolumna J), korekta szacunków PE i MM, Bootstrap zamiast Tailwind,
   arkusz przemianowany na `WBS - Czysty`; godziny arkuszy pochodnych zsynchronizowane z `WBS`.
7. Konfiguracja Symfony/Doctrine, bazy, API Platform i JWT przeniesione z PW na MM (za zgodą PW, 2026-11-29).
8. `WBS - Czysty` arkuszem głównym, `WBS` archiwalny (2026-11-30). Kamienie M1–M7 zastąpione 3 fazami, pakiety
   bez kodów, nowe zadania (bez godzin, czerwone tło), „O mnie” i „Dostępność” w fazie Rozszerzonej. `Backend` / `Frontend` podzielone
   dokładnie według `WBS - Czysty`; godziny i przydział przypisane po nazwach zadań. **Aktualna.**
