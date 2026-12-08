import { api } from './client';

/** Kolekcja w formacie JSON-LD / Hydra zwracana przez API Platform. */
export type HydraCollection<T> = {
  member: T[];
  totalItems?: number;
  view?: { first?: string; last?: string; next?: string; previous?: string };
};

export async function getCollection<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
  options?: { signal?: AbortSignal },
): Promise<HydraCollection<T>> {
  const { data } = await api.get<HydraCollection<T>>(path, { params, signal: options?.signal });
  return data;
}
