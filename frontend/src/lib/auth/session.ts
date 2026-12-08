/** Nazwa ciasteczka httpOnly z tokenem JWT (zgodna z backend/config/packages/lexik_jwt_authentication.yaml). */
export const AUTH_COOKIE_NAME = 'BEARER';

type JwtPayload = {
  exp?: unknown;
};

function decodeBase64Url(segment: string): string | null {
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return atob(padded);
  } catch {
    return null;
  }
}

/**
 * Szybkie sprawdzenie obecności, kształtu i ważności (`exp`) tokenu JWT na potrzeby routingu.
 * Podpis kryptograficzny RS256 zawsze weryfikuje backend Symfony na żądaniach `/api/*`.
 */
export function hasValidSessionToken(
  token: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return false;

  try {
    const payload = JSON.parse(decoded) as JwtPayload;
    return typeof payload.exp === 'number' && payload.exp > nowSeconds;
  } catch {
    return false;
  }
}

/** Zabezpieczenie przed open redirect — akceptuje wyłącznie wewnętrzne trasy `/panel`. */
export function isSafeRedirectPath(path: string | null): path is string {
  if (!path) return false;
  return (path === '/panel' || path.startsWith('/panel/')) && !path.startsWith('//');
}
