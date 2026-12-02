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
    label: 'Nawigacja panelu',
    activity: 'Aktywność',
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
    logoutSubmitting: 'Wylogowywanie…',
    emailLabel: 'Adres e-mail',
    emailPlaceholder: 'np. jan@example.com',
    passwordLabel: 'Hasło',
    confirmPasswordLabel: 'Powtórz hasło',
    firstNameLabel: 'Imię (opcjonalnie)',
    firstNamePlaceholder: 'np. Anna',
    showPassword: 'Pokaż hasło',
    hidePassword: 'Ukryj hasło',
    backHome: 'Wróć do strony głównej',
    registerTitle: 'Utwórz konto',
    registerSubmitting: 'Tworzenie konta…',
    haveAccount: 'Masz już konto?',
    privacyAcceptPrefix: 'Akceptuję',
    privacyPolicyAccusative: 'politykę prywatności',
    passwordHintMinLength: 'co najmniej 8 znaków',
    passwordHintComplexity: 'wielka litera i cyfra (zalecane)',
    loginTitle: 'Zaloguj się',
    loginSubmitting: 'Logowanie…',
    noAccount: 'Nie masz konta?',
    registeredNotice: 'Konto zostało utworzone. Możesz się zalogować.',
    invalidCredentials: 'Nieprawidłowy adres e-mail lub hasło.',
    lockoutHint: 'Po {max} nieudanych próbach logowanie jest czasowo blokowane.',
    attemptsRemaining: 'Pozostało prób przed blokadą: {count}.',
    lockedOut: 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za {time}.',
    validation: {
      emailRequired: 'Podaj adres e-mail.',
      emailInvalid: 'Podaj poprawny adres e-mail.',
      emailTooLong: 'Adres e-mail może mieć maksymalnie 180 znaków.',
      emailTaken: 'Konto z tym adresem e-mail już istnieje.',
      firstNameTooLong: 'Imię może mieć maksymalnie 100 znaków.',
      passwordRequired: 'Podaj hasło.',
      passwordTooShort: 'Hasło musi mieć co najmniej 8 znaków.',
      confirmPasswordRequired: 'Powtórz hasło.',
      passwordsMismatch: 'Hasła się różnią.',
      privacyRequired: 'Zaakceptuj politykę prywatności, aby utworzyć konto.',
    },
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
    featuresTitle: 'Co możesz robić',
    features: {
      log: 'Zapisuj aktywności: forma ćwiczenia, data, kroki i spalone kalorie.',
      charts: 'Oglądaj wykresy z przybliżaniem i przewijaniem.',
      history: 'Przeglądaj historię z filtrami i sortowaniem.',
      goals: 'Sprawdzaj podsumowanie okresu w zakładce „O mnie”.',
    },
  },
  privacy: {
    title: 'Polityka prywatności',
    back: 'Wróć do strony głównej',
    adminTitle: 'Administrator danych',
    adminText:
      'Aplikacja SAMOZAMYKACZ powstaje jako projekt zespołowy na zajęcia i działa lokalnie. Administratorem danych jest zespół projektowy SAMOZAMYKACZ.',
    scopeTitle: 'Jakie dane zbieramy',
    scopeText:
      'Adres e-mail, imię, wiek, wagę i wzrost (opcjonalnie) oraz zapisane przez Ciebie aktywności: data, kroki, spalone kalorie i inne miary. Dane o aktywności mogą być danymi dotyczącymi zdrowia.',
    purposeTitle: 'Cel i podstawa przetwarzania',
    purposeText:
      'Dane służą wyłącznie do działania aplikacji: logowania, zapisu i prezentacji Twoich aktywności. Przetwarzamy je na podstawie Twojej zgody wyrażonej przy rejestracji.',
    accessTitle: 'Kto ma dostęp',
    accessText:
      'Widzisz tylko własne dane. Nie przekazujemy danych podmiotom trzecim i nie ma w aplikacji konta administratora.',
    retentionTitle: 'Okres przechowywania',
    retentionText: 'Dane przechowujemy do czasu usunięcia konta lub zakończenia projektu.',
    rightsTitle: 'Twoje prawa',
    rightsText:
      'Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz wniesienia skargi do Prezesa UODO.',
    cookiesTitle: 'Pliki cookie',
    cookiesText:
      'Niezbędne pliki cookie służą do utrzymania sesji logowania i zapamiętania wyboru dotyczącego cookie. Opcjonalnych plików cookie nie ustawiamy bez Twojej zgody.',
  },
} as const;

type Dict = typeof pl;

/** Ścieżki do liści słownika, np. `nav.home`. */
type Path<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Path<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TranslationKey = Path<Dict>;
