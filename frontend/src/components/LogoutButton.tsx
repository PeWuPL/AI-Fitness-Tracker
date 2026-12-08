'use client';

import { useUser } from '@/components/UserProvider';
import { useLogout } from '@/hooks/useLogout';
import { t } from '@/i18n';

type LogoutButtonProps = {
  /** Opcjonalny callback (np. wyczyszczenie kontekstu sesji po stronie klienta). */
  onLoggedOut?: () => void;
  className?: string;
};

/** Przycisk wylogowania (SRS: WF-10.4). */
export default function LogoutButton({ onLoggedOut, className }: LogoutButtonProps) {
  const { clearSession } = useUser();
  const { logout, submitting, error } = useLogout(() => {
    clearSession();
    onLoggedOut?.();
  });

  return (
    <div className={className}>
      {error && (
        <div role="alert" className="alert alert-danger py-2 mb-2">
          {error}
        </div>
      )}
      <button
        type="button"
        className="btn btn-outline-danger w-100 py-2"
        onClick={logout}
        disabled={submitting}
      >
        {submitting ? t('auth.logoutSubmitting') : t('auth.logout')}
      </button>
    </div>
  );
}
