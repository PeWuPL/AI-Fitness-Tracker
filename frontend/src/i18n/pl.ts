/**
 * Słownik tekstów interfejsu (PL). Nowe teksty UI dodajemy tutaj, nie w komponentach.
 * Klucze zagnieżdżone, dostępne jako `t('nav.home')`.
 */
export const pl = {
  app: {
    name: 'SAMOZAMYKACZ',
    tagline: 'Aplikacja do rejestrowania aktywności fizycznej',
  },
  nav: {
    home: 'Menu główne',
    record: 'Mierzenie aktywności',
    about: 'O mnie',
  },
  common: {
    save: 'Zapisz',
    cancel: 'Anuluj',
    delete: 'Usuń',
    edit: 'Edytuj',
    back: 'Wstecz',
    loading: 'Ładowanie…',
    empty: 'Brak danych',
  },
  auth: {
    login: 'Zaloguj się',
    register: 'Utwórz konto',
    logout: 'Wyloguj się',
  },
  errors: {
    generic: 'Coś poszło nie tak. Spróbuj ponownie.',
    network: 'Brak połączenia z serwerem.',
    unauthorized: 'Sesja wygasła. Zaloguj się ponownie.',
  },
  cookies: {
    message:
      'Używamy niezbędnych plików cookie. Opcjonalne pliki cookie włączymy tylko za Twoją zgodą.',
    accept: 'Akceptuję opcjonalne',
    reject: 'Odrzucam opcjonalne',
    policyLink: 'Polityka prywatności',
  },
  landing: {
    title: 'Notuj aktywność. Zobacz postępy.',
    lead: 'Zapisuj treningi, śledź kroki i kalorie oraz oglądaj wykresy dla każdej formy ćwiczeń.',
  },
} as const;

type Dict = typeof pl;

/** Ścieżki do liści słownika, np. `nav.home`. */
type Path<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Path<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TranslationKey = Path<Dict>;
