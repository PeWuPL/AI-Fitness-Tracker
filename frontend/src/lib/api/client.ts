import axios, { AxiosError } from 'axios';
import { ApiError, type Violation } from './errors';

// Domyślnie ścieżki względne: /api/* przekazuje do Symfony Next.js (rewrites).
const baseURL = process.env.NEXT_PUBLIC_API_URL ?? '';

type ErrorBody = {
  detail?: string;
  description?: string;
  title?: string;
  violations?: Violation[];
};

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** Rejestruje callback wywoływany przy 401 (np. przekierowanie po wygaśnięciu sesji). Zwraca funkcję wypisującą. */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export const api = axios.create({
  baseURL,
  // JWT w ciasteczku httpOnly (IK-3).
  withCredentials: true,
  headers: { Accept: 'application/ld+json' },
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const err = error as AxiosError<ErrorBody>;
    const status = err.response?.status ?? null;
    if (status === 401) unauthorizedListeners.forEach((listener) => listener());
    const body = err.response?.data;
    const message = body?.detail ?? body?.description ?? body?.title ?? err.message;
    throw new ApiError(message, status, body?.violations ?? []);
  },
);
