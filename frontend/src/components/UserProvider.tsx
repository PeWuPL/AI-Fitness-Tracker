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
async function fetchSessionState(): Promise<SessionState> {
  try {
    await api.get('/api/exercise_types');
    return { status: 'authenticated', user: null, error: null };
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 401) {
      return { status: 'unauthenticated', user: null, error: null };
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
  const mountedRef = useRef(true);

  const clearSession = useCallback(() => {
    setState({ status: 'unauthenticated', user: null, error: null });
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    const next = await fetchSessionState();
    if (mountedRef.current) {
      setState(next);
    }
    return next.status === 'authenticated';
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let active = true;

    fetchSessionState().then((next) => {
      if (active) {
        setState(next);
      }
    });

    // Każde 401 z dowolnego żądania API automatycznie czyści kontekst sesji.
    const unsubscribe = onUnauthorized(() => {
      setState({ status: 'unauthenticated', user: null, error: null });
    });

    return () => {
      active = false;
      mountedRef.current = false;
      unsubscribe();
    };
  }, []);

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
