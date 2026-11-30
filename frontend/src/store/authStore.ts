import { create } from 'zustand';
import { disconnectSocket } from '../api/socket';
import { User } from '../types/auth.types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
  setInitialized: (value: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false,

  setAuth: (user, accessToken) =>
    set({
      user,
      accessToken,
      isAuthenticated: true,
    }),

  setAccessToken: (accessToken) =>
    set({
      accessToken,
    }),

  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),

  setInitialized: (value) =>
    set({
      isInitialized: value,
    }),

  clearAuth: () => {
    disconnectSocket();
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
    });
  },
}));
