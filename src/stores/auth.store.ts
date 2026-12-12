import { create } from 'zustand';
import type { AuthUser } from '@/types/auth.types';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
  setInitialized: (value: boolean) => void;
}

/**
 * El accessToken vive únicamente en memoria (nunca en localStorage) para prevenir robo por XSS.
 * Al recargar la página se renueva de forma transparente mediante cookie HttpOnly (/auth/refresh).
 */
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setSession: (accessToken, user) =>
    set({
      accessToken,
      user,
      isInitialized: true,
    }),
  clearSession: () =>
    set({
      accessToken: null,
      user: null,
      isInitialized: true,
    }),
  setInitialized: (value) => set({ isInitialized: value }),
}));
