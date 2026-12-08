/**
 * Obsługa czasowej blokady po nieudanych próbach logowania po stronie klienta (SRS: WF-1.5, UI-2.1.5).
 * Właściwe egzekwowanie limitu zapewnia backend (HTTP 429); stan w sessionStorage chroni przed
 * przypadkowym wyzerowaniem licznika i odliczania po odświeżeniu karty.
 */
export const MAX_FAILED_ATTEMPTS = 5;
export const DEFAULT_LOCKOUT_SECONDS = 15 * 60;

const STORAGE_KEY = 'login_lockout_state';

export type LockoutState = {
  attempts: number;
  lockedUntil: number | null;
};

const EMPTY_STATE: LockoutState = { attempts: 0, lockedUntil: null };
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedState: LockoutState = EMPTY_STATE;

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeLockout(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getServerLockoutSnapshot(): LockoutState {
  return EMPTY_STATE;
}

function saveState(state: LockoutState): void {
  cachedState = state;
  if (typeof window === 'undefined') return;
  try {
    const raw = JSON.stringify(state);
    cachedRaw = raw;
    window.sessionStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Tryb prywatny lub brak dostępu do storage — działamy wyłącznie w pamięci komponentu.
  }
  notify();
}

export function readLockoutState(): LockoutState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = EMPTY_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const now = Date.now();
    const lockedUntil =
      typeof parsed.lockedUntil === 'number' && parsed.lockedUntil > now
        ? parsed.lockedUntil
        : null;
    const attempts =
      lockedUntil !== null
        ? MAX_FAILED_ATTEMPTS
        : typeof parsed.attempts === 'number' && parsed.attempts > 0 && !parsed.lockedUntil
          ? Math.min(parsed.attempts, MAX_FAILED_ATTEMPTS - 1)
          : 0;
    cachedState = { attempts, lockedUntil };
    return cachedState;
  } catch {
    return cachedState;
  }
}

export function recordFailedAttempt(current: LockoutState, now = Date.now()): LockoutState {
  const attempts = current.attempts + 1;
  const lockedUntil = attempts >= MAX_FAILED_ATTEMPTS ? now + DEFAULT_LOCKOUT_SECONDS * 1000 : null;
  const next: LockoutState = { attempts, lockedUntil };
  saveState(next);
  return next;
}

export function applyServerLockout(
  seconds = DEFAULT_LOCKOUT_SECONDS,
  now = Date.now(),
): LockoutState {
  const next: LockoutState = {
    attempts: MAX_FAILED_ATTEMPTS,
    lockedUntil: now + Math.max(1, seconds) * 1000,
  };
  saveState(next);
  return next;
}

export function clearLockout(): LockoutState {
  cachedRaw = null;
  cachedState = EMPTY_STATE;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // jw.
    }
  }
  notify();
  return EMPTY_STATE;
}

/** Zwraca pozostały czas w formacie `m:ss` (np. `4:59`). */
export function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
