import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ApiError, type Violation } from './errors';

// Domyślnie ścieżki względne: /api/* przekazuje do Symfony Next.js (rewrites).
const baseURL = process.env.NEXT_PUBLIC_API_URL ?? '';

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'X-CSRF-Token';
const CSRF_ERROR_TYPE = 'urn:samozamykacz:error:csrf';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

type ErrorBody = {
  type?: string;
  detail?: string;
  description?: string;
  title?: string;
  violations?: Violation[];
};

type CsrfRequestConfig = InternalAxiosRequestConfig & {
  _csrfRetried?: boolean;
};

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** Rejestruje callback wywoływany przy 401 (np. przekierowanie po wygaśnięciu sesji). Zwraca funkcję wypisującą. */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  for (const entry of document.cookie.split(';')) {
    const trimmed = entry.trim();
    if (trimmed.startsWith(prefix)) {
      const raw = trimmed.slice(prefix.length);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return null;
}

export const api = axios.create({
  baseURL,
  // JWT w ciasteczku httpOnly (IK-3) + XSRF-TOKEN dla ochrony CSRF.
  withCredentials: true,
  headers: { Accept: 'application/ld+json' },
});

// Współdzielona obietnica zapobiega równoległym wywołaniom /api/csrf-token przy kilku mutacjach naraz.
let pendingCsrfFetch: Promise<string | null> | null = null;

async function ensureCsrfToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh) {
    const existing = readCookie(CSRF_COOKIE_NAME);
    if (existing) return existing;
  }

  if (!pendingCsrfFetch) {
    pendingCsrfFetch = api
      .get<{ csrfToken?: string }>('/api/csrf-token')
      .then((res) => readCookie(CSRF_COOKIE_NAME) ?? res.data?.csrfToken ?? null)
      .finally(() => {
        pendingCsrfFetch = null;
      });
  }

  return pendingCsrfFetch;
}

// Przed mutacjami (POST/PUT/PATCH/DELETE) dołączamy nagłówek X-CSRF-Token (wzorzec double-submit cookie).
api.interceptors.request.use(async (config) => {
  if (typeof document === 'undefined') return config;
  const method = (config.method ?? 'GET').toUpperCase();
  if (SAFE_METHODS.has(method)) return config;

  const csrfConfig = config as CsrfRequestConfig;
  if (csrfConfig._csrfRetried && config.headers.get(CSRF_HEADER_NAME)) {
    return config;
  }

  const token = await ensureCsrfToken();
  if (token) {
    config.headers.set(CSRF_HEADER_NAME, token);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const err = error as AxiosError<ErrorBody>;
    const status = err.response?.status ?? null;
    const config = err.config as CsrfRequestConfig | undefined;
    const method = (config?.method ?? 'GET').toUpperCase();

    // Jeśli token CSRF wygasł lub pochodził sprzed zmiany sekretu, jednorazowo go odświeżamy przy błędzie CSRF 403.
    if (
      typeof document !== 'undefined' &&
      status === 403 &&
      err.response?.data?.type === CSRF_ERROR_TYPE &&
      config &&
      !SAFE_METHODS.has(method) &&
      !config._csrfRetried
    ) {
      config._csrfRetried = true;
      const freshToken = await ensureCsrfToken(true);
      if (freshToken) {
        config.headers.set(CSRF_HEADER_NAME, freshToken);
        return api.request(config);
      }
    }

    if (status === 401) unauthorizedListeners.forEach((listener) => listener());
    const body = err.response?.data;
    const message = body?.detail ?? body?.description ?? body?.title ?? err.message;
    throw new ApiError(message, status, body?.violations ?? []);
  },
);
