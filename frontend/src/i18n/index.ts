import { pl, type TranslationKey } from './pl';

export type { TranslationKey };

/**
 * Zwraca tekst dla klucza (typowane klucze). Obecnie jedna wersja językowa (PL);
 * dodanie kolejnej to nowy słownik o tym samym kształcie i wybór w tym miejscu.
 * Parametry w treści: `{nazwa}`.
 */
export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const value = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], pl) as string;
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}
