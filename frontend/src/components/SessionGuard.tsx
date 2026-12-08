'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { onUnauthorized } from '@/lib/api/client';

/**
 * Nasłuchuje odpowiedzi HTTP 401 z klienta API w części zamkniętej (/panel)
 * i przekierowuje użytkownika na ekran logowania z informacją o wygaśnięciu sesji.
 */
export default function SessionGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const redirectingRef = useRef(false);

  useEffect(() => {
    // Panel może zostać ponownie pokazany (React <Activity>) po ponownym logowaniu,
    // z zachowanym refem — każda nowa subskrypcja zaczyna od stanu „bez przekierowania”.
    redirectingRef.current = false;
    return onUnauthorized(() => {
      if (redirectingRef.current) return;
      redirectingRef.current = true;

      const params = new URLSearchParams({ expired: '1' });
      if (pathname && pathname !== '/panel') {
        params.set('next', pathname);
      }
      router.replace(`/login?${params.toString()}`);
      router.refresh();
    });
  }, [pathname, router]);

  return null;
}
