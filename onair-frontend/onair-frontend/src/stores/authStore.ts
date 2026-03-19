import { create } from 'zustand';
import type { User } from '@/features/auth/types/auth.types';
import {
  getCurrentUser,
  setStoredUser,
  setStoredAuthFlag,
  loadStoredAuthFlag,
} from '@/features/auth/api/authService';

interface AuthState {
  user: User | null;
  userId: string | null;
  isAuthenticated: boolean;
  initialize: () => void;
  setUser: (user: User | null) => void;
  updateUserProfile: (profile: Partial<User>) => void;
  setAuthenticated: (value: boolean) => void;
  clearAuth: () => void;
}

const deriveUserId = (user: User | null): string | null => {
  if (!user) return null;
  if (user.userId) return user.userId;
  if (typeof user.id === 'string' || typeof user.id === 'number') {
    return String(user.id);
  }
  if (user.loginId) return user.loginId;
  return null;
};

const normalizeUser = (user: User | null): User | null => {
  if (!user) return null;
  const userId = deriveUserId(user);
  return {
    ...user,
    userId: userId ?? undefined,
  };
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  userId: null,
  isAuthenticated: false,

  initialize: () => {
    const storedUser = normalizeUser(getCurrentUser());
    const isAuthenticated = loadStoredAuthFlag();

    set({
      user: storedUser,
      userId: deriveUserId(storedUser),
      isAuthenticated,
    });
  },

  setUser: (user) => {
    const normalized = normalizeUser(user);
    setStoredUser(normalized);
    set({
      user: normalized,
      userId: deriveUserId(normalized),
    });
  },

  updateUserProfile: (profile) => {
    set((state) => {
      const merged = normalizeUser({
        ...(state.user ?? {}),
        ...profile,
      });
      setStoredUser(merged);
      return {
        user: merged,
        userId: deriveUserId(merged),
      };
    });
  },

  setAuthenticated: (value) => {
    setStoredAuthFlag(value);
    set({ isAuthenticated: value });
  },

  clearAuth: () => {
    setStoredUser(null);
    setStoredAuthFlag(false);
    set({
      user: null,
      userId: null,
      isAuthenticated: false,
    });
  },
}));
