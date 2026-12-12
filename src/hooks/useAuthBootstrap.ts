import { useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export function useAuthBootstrap() {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);

  useEffect(() => {
    if (isInitialized) return;
    let cancelled = false;

    authService
      .refresh()
      .then((data) => {
        if (!cancelled) {
          setSession(data.accessToken, data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isInitialized, setSession, clearSession]);
}
