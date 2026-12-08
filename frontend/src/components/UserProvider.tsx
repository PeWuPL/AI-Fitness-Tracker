'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { t } from '@/i18n';
import { api, onUnauthorized } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { User } from '@/types';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type UserContextValue = {
  status: SessionStatus;
  isAuthenticated: boolean;
  /** Profil użytkownika będzie uzupełniany po dodaniu endpointu /api/me w KM3. */
  user: User | null;
  error: string | null;
  refreshSession: () => Promise<boolean>;
  clearSession: () => void;
};

type SessionState = {
  status: SessionStatus;
  user: User | null;
  error: string | null;
};

const UserContext = createContext<UserContextValue | null>(null);

/**
 * Tymczasowa weryfikacja sesji przez chroniony endpoint KM2 (ROLE_USER).
 * Gdy MM doda w KM3 endpoint profilu (/api/me), wystarczy podmienić to wywołanie i zwrócić User.
 */
async function fetchSessionState(signal: AbortSignal): Promise<SessionState | null> {
  try {
    const response = await api.get('/api/exercise_types', {
      signal,
      // 401 podczas sprawdzania sesji jest oczekiwanym stanem na stronach publicznych — nie wyzwalamy onUnauthorized.
      validateStatus: (status) => (status >= 200 && status < 300) || status === 401,
    });
    if (response.status === 401) {
      return { status: 'unauthenticated', user: null, error: null };
    }
    return { status: 'authenticated', user: null, error: null };
  } catch (err: unknown) {
    if (signal.aborted) {
      return null;
    }
    const message =
      err instanceof ApiError && err.status === null ? t('errors.network') : t('errors.generic');
    return { status: 'unauthenticated', user: null, error: message };
  }
}

/**
 * Globalny kontekst sesji zalogowanego użytkownika (WBS: Sesja i routing).
 * Synchronizuje stan sesji przy starcie, po logowaniu, po wylogowaniu i na każde 401 z API.
 */
export function UserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    status: 'loading',
    user: null,
    error: null,
  });
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelPending = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    requestIdRef.current += 1;
  }, []);

  const clearSession = useCallback(() => {
    cancelPending();
    setState({ status: 'unauthenticated', user: null, error: null });
  }, [cancelPending]);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    cancelPending();
    const requestId = requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const next = await fetchSessionState(controller.signal);
    if (next === null || requestId !== requestIdRef.current || controller.signal.aborted) {
      return false;
    }

    abortControllerRef.current = null;
    setState(next);
    return next.status === 'authenticated';
  }, [cancelPending]);

  useEffect(() => {
    void refreshSession();

    // Każde 401 z dowolnego żądania API automatycznie czyści kontekst sesji.
    const unsubscribe = onUnauthorized(() => {
      cancelPending();
      setState({ status: 'unauthenticated', user: null, error: null });
    });

    return () => {
      cancelPending();
      unsubscribe();
    };
  }, [refreshSession, cancelPending]);

  const value = useMemo<UserContextValue>(
    () => ({
      status: state.status,
      isAuthenticated: state.status === 'authenticated',
      user: state.user,
      error: state.error,
      refreshSession,
      clearSession,
    }),
    [state, refreshSession, clearSession],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser musi być wywołany wewnątrz UserProvider.');
  }
  return ctx;
}
