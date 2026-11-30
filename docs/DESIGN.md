# Projekt interfejsu (makiety)

Źródło: makiety w `docs/` (2026-11-30). Wymagania z makiet mają identyfikatory **MK-x.y**; w nawiasie
odpowiednik w SRS (`SRS.md`, sekcja 5.1). Rozbieżności makiet z SRS rozstrzygnięto 2026-11-30 (sekcja
„Decyzje” na końcu); SRS uzupełniono o wynikające z nich wymagania.

| Plik | Ekrany |
|---|---|
| `Ekrany_główne.png` | Aktywność (Home), Mierz aktywność (przed startem i w trakcie), O mnie |
| `Aktywności.png` | Szczegóły aktywności, Dodaj aktywność, Formy ćwiczeń |
| `Logowanie.png` | Zaloguj się, Utwórz konto |

## MK-0 Styl i elementy wspólne
- MK-0.1 Ciemny motyw: tło grafitowe, karty z zaokrąglonymi rogami i jasną obwódką.
- MK-0.2 Kolor akcentu: turkusowy (górny pasek, dolna wstążka, przyciski główne, aktywne elementy, linie wykresów).
- MK-0.3 Kolory znaczeniowe: czerwony — akcje usuwające / zakończenie (obwódka + tekst); zielony — wartości
  wyróżnione (kcal, tętno) i spełnione warunki hasła.
- MK-0.4 Przyciski: główny — wypełniony akcentem; drugorzędny — obrys (np. „Anuluj”); usuwający — czerwony obrys.
- MK-0.5 Nagłówek ekranu: tytuł wielkimi literami na ekranach wstążki („AKTYWNOŚĆ”, „MIERZ AKT.”, „O MNIE”);
  ekrany podrzędne — strzałka „wstecz” + tytuł („Bieganie”, „Dodaj aktywność”, „Formy ćwiczeń”).
- MK-0.6 Dolna wstążka (UI-4.1): 3 ikony — dom (Home), cel/tarcza (Mierz aktywność), osoba (O mnie);
  aktywny ekran podkreślony kreską pod ikoną. Ikony bez podpisów → wymagane `aria-label` (UI-12.2.2).
- MK-0.7 Ekrany logowania i rejestracji nie mają wstążki.
- MK-0.8 Pola formularzy: etykieta nad polem, podpowiedź pod polem (zakres wartości), pełna szerokość.
- MK-0.9 Układ mobilny (jedna kolumna, szerokość telefonu) — wersja desktop nie jest zaprojektowana.

## MK-1 Aktywność (Home) — `Ekrany_główne.png`, ekran 1
- MK-1.1 Karta wykresu „Aktywność”: wykres liniowy wartości w ciągu dnia (oś czasu godzinowa, 8:00–20:00),
  zaznaczony punkt maksimum (UI-5.1.2).
- MK-1.2 Przycisk „DZISIAJ >” — powrót do bieżącego dnia.
- MK-1.3 Przyciski ‹ › i kropki stronicowania pod wykresem — przełączanie kart (UI-5.2.1, 5.2.3).
- MK-1.4 Sekcja „HISTORIA AKTYWNOŚCI” z kartami wpisów (UI-5.3, WF-6.11): tytuł wpisu (nadaje użytkownik),
  forma (etykieta „Bieganie”), dystans, śr. tempo, czas, tętno; miniatura „MAPA” — statyczny obraz zastępczy.
- MK-1.5 Pasek akcji pod wpisem (WF-6.12): ulubione, link/udostępnij, pobierz, więcej, polub, statystyki, trofeum.

## MK-2 Mierz aktywność (Record) — `Ekrany_główne.png`, ekrany 2 i 4 (UI-8.3, WF-7.8)
Elementy **wyłącznie kosmetyczne** — bez GPS i geolokalizacji. Dane aktywności zapisuje formularz MK-5.
- MK-2.1 Wybór formy ćwiczenia (lista rozwijana, np. „BIEG”).
- MK-2.2 Przycisk „START >>>”; po starcie zmienia się w czerwony „ZAKOŃCZ X”.
- MK-2.3 Stoper „CZAS TRENINGU” (`--:--:--` przed startem, np. `00:00:08` w trakcie; ramka w kolorze akcentu).
- MK-2.4 Trzy kafelki: DYSTANS (km), TEMPO (/km), KCAL — wartości wpisane ręcznie lub losowe.
- MK-2.5 Mapa — statyczny obraz zastępczy (pozycja i trasa tylko na obrazku).

## MK-3 O mnie — `Ekrany_główne.png`, ekran 3 (UI-10, WF-9.7–9.8)
Ekran informacji o koncie: średnia aktywność miesiąca i dane konta.
- MK-3.1 Nagłówek z awatarem (inicjał imienia) i tytułem „O MNIE” (UI-10.4.1).
- MK-3.2 Karta „Wykres dzienny”: wykres słupkowy tygodnia PN–ND, bieżący dzień wyróżniony (UI-10.3.5).
- MK-3.3 Sekcja „STATYSTYKI” — średnia aktywność miesiąca: spalone kcal, krew/tętno (bpm), dystans / VO2 max,
  liczba treningów (UI-10.3).
- ~~MK-3.4 Karta „Zaloguj”~~ — usunięta; logowanie tylko na ekranie MK-7. W jej miejscu panel użytkownika (UI-11):
  profil, ulubiona aktywność, „Wyloguj się” — do zaprojektowania (MK-9.5).
- MK-3.5 Wejście do „Formy ćwiczeń” jest w zakładce O mnie (aktywna ikona na ekranie form).

## MK-4 Szczegóły aktywności — `Aktywności.png`, ekran 1 (UI-7)
- MK-4.1 Tytuł = nazwa formy, strzałka wstecz.
- MK-4.2 Karta danych: forma, data (format słowny „26 listopada 2026”), kroki (separator tysięcy „10 420”),
  spalone kalorie („645 kcal”), **kcal na 1000 kroków** (wyliczane, gdy kroki > 0 — WF-6.13).
- MK-4.3 Przyciski „Edytuj pomiary” (główny, ikona ołówka) i „Usuń aktywność” (czerwony, ikona kosza) (UI-7.2).
- MK-4.4 Do dodania (UI-7.1.6–7.1.7): tytuł oraz pozostałe miary (dystans, czas, tempo, tętno, VO2 max).

## MK-5 Dodaj aktywność — `Aktywności.png`, ekran 2 (UI-8)
- MK-5.1 Pola: forma ćwiczenia (lista), data (wybór daty, format `RRRR-MM-DD`), kroki, spalone kalorie (kcal).
  Do dodania (WF-7.5): godzina rozpoczęcia, tytuł, dystans, czas trwania, tempo, tętno, VO2 max.
- MK-5.2 Podpowiedzi pod polami (zakresy 0–100 000 kroków, 0–20 000 kcal) są poglądowe; walidacja wg WF-7.7
  (miary nieujemne, kroki całkowite, co najmniej jedna miara).
- MK-5.3 Przyciski „Zapisz aktywność” i „Anuluj”.

## MK-6 Formy ćwiczeń — `Aktywności.png`, ekran 3 (UI-9)
- MK-6.1 Przycisk „+ Dodaj formę” u góry.
- MK-6.2 Lista form: nazwa + liczba aktywności („24 aktywności”), ikony edycji i usunięcia (czerwona).
- MK-6.3 Dodawanie w karcie pod listą „Nowa forma ćwiczenia”: pole nazwy, „Anuluj”, „Zapisz”.
  Brak pola typu wykresu (WF-8.1) — do uzupełnienia w makiecie.

## MK-7 Zaloguj się — `Logowanie.png`, ekran 1 (UI-2)
- MK-7.1 Pola: adres e-mail, hasło z przyciskiem pokaż/ukryj (ikona oka).
- MK-7.2 Przycisk „Zaloguj się”; pod nim informacja: po 5 nieudanych próbach logowanie jest czasowo blokowane
  (WF-1.5). Tekst „Demo: dowolny e-mail i hasło demo1234” nie trafia do aplikacji.
- MK-7.3 Odnośnik „Nie masz konta? Utwórz konto” (UI-2.2.1).

## MK-8 Utwórz konto — `Logowanie.png`, ekran 2 (UI-3)
- MK-8.1 Pola: imię, adres e-mail, hasło (pokaż/ukryj), powtórz hasło.
- MK-8.2 Lista warunków hasła na żywo (zielony ✓ po spełnieniu). Warunki w makiecie są poglądowe; obowiązuje
  WF-1.3 (co najmniej 8 znaków).
- MK-8.3 Pole wyboru „Akceptuję politykę prywatności” (odnośnik do UI-13.1) — wymagane do rejestracji.
- MK-8.4 Przycisk „Utwórz konto”; odnośnik „Masz już konto? Zaloguj się” (UI-3.3.1).

## MK-9 Ekrany do zaprojektowania (brak w makietach)
Wymagane przez SRS; układ zgodny ze stylem MK-0.
- MK-9.1 Publiczna strona główna (UI-1).
- MK-9.2 Polityka prywatności i baner ciasteczek (UI-13).
- MK-9.3 Panel filtrowania i sortowania historii (UI-6) oraz komunikat o braku wyników.
- MK-9.4 Wybór okresu podsumowania na ekranie O mnie (UI-10.1.3–10.1.5).
- MK-9.5 Panel użytkownika na ekranie O mnie: profil, ulubiona aktywność, „Wyloguj się” (UI-11).
- MK-9.6 Okna potwierdzenia usuwania (UI-12.1.3), w tym ostrzeżenie przy usuwaniu formy (UI-9.2.6).
- MK-9.7 Komunikat „Brak aktywności” z odnośnikiem do dodawania (UI-5.1.6–5.1.7).

## Decyzje (2026-11-30)
- **R-1 Mierz aktywność:** stoper, kafelki i mapa są kosmetyczne; bez GPS (MK-2, WF-7.8).
- **R-2 Dane:** dystans, tempo, czas, tętno, VO2 max to zwykłe miary — wpisywane ręcznie lub losowe; mapa to obraz
  zastępczy; tytuł aktywności nadaje użytkownik (WF-7.5).
- **R-3 Pola:** „wartość” i „notatka” usunięte z aktywności (więc i jednostka formy). Aktywność musi mieć co najmniej
  jedną miarę (WF-7.6, wymóg OG-6).
- **R-4 Brakujące ekrany:** do dodania — MK-9.
- **R-5 Nowe elementy** dopisane do SRS: WF-1.6, WF-4.5, WF-6.11–6.13, WF-8.5, UI-2.1.6, UI-3.1.7–3.1.11, UI-5.3.7–5.3.10,
  UI-7.1.6–7.1.8, UI-9.1.5.
- **R-6 O mnie:** ekran informacji o koncie (średnia aktywność miesiąca + dane konta); logowanie to osobny ekran.
- **R-7 Blokada:** 5 nieudanych prób, blokada czasowa (WF-1.5).
- **R-8, R-9:** reguły hasła i zakresy pól w makietach są kosmetyczne; obowiązuje SRS.

## Otwarte
- **R-10 Nazwy ekranów:** makiety „AKTYWNOŚĆ” / „MIERZ AKT.”, SRS „Menu główne” / „Mierzenie aktywności”.
- Działanie przycisków paska akcji (MK-1.5) i miara pokazywana na wykresie dnia (MK-1.1) — `OPEN_ISSUES.md`.
