export type Violation = { propertyPath: string; message: string };

/** Znormalizowany błąd odpowiedzi API (API Platform: ld+json / problem). */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly violations: Violation[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Błędy walidacji pól w postaci { pole: komunikat } do wyświetlenia przy formularzu. */
  get fieldErrors(): Record<string, string> {
    return Object.fromEntries(this.violations.map((v) => [v.propertyPath, v.message]));
  }
}
