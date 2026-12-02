'use client';

import { useSyncExternalStore } from 'react';

/** Decyzja o opcjonalnych plikach cookie (WF-2.3). `null` = jeszcze nie podjęto. */
export type Consent = 'accepted' | 'rejected' | null;

const KEY = 'cookie_consent';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function getSnapshot(): Consent {
  const value = window.localStorage.getItem(KEY);
  return value === 'accepted' || value === 'rejected' ? value : null;
}

/** Przed hydracją i na serwerze nie znamy decyzji — `undefined` (baner jeszcze się nie pokazuje). */
function getServerSnapshot(): undefined {
  return undefined;
}

export function setConsent(value: Exclude<Consent, null>) {
  window.localStorage.setItem(KEY, value);
  listeners.forEach((listener) => listener());
}

/**
 * Aktualna decyzja. Opcjonalne skrypty/cookie wolno ładować tylko, gdy `=== 'accepted'` (WF-2.4).
 * `undefined` oznacza, że jeszcze nie odczytano wartości po stronie klienta.
 */
export function useConsent(): Consent | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
