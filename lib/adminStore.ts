'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  organizationId?: string;
  membershipRole?: string;
  permissions: Record<string, Record<string, boolean>>;
  lastLogin?: string;
}

interface AdminState {
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  hasHydrated: boolean;
  sessionStatus: 'idle' | 'checking' | 'authenticated' | 'unauthenticated';
  setAdmin: (admin: Admin) => void;
  setToken: (token: string) => void;
  setLoading: (loading: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  logout: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  verifyToken: () => Promise<boolean>;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      admin: null,
      token: null,
      isLoading: false,
      hasHydrated: false,
      sessionStatus: 'idle',

      setAdmin: (admin) => set({ admin }),
      setToken: (token) => set({ token }),
      setLoading: (loading) => set({ isLoading: loading }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      logout: () => {
        void fetch('/api/admin/logout', { method: 'POST' });
        set({ admin: null, token: null, sessionStatus: 'unauthenticated' });
        // Clear from localStorage
        localStorage.removeItem('admin-store');
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true, sessionStatus: 'checking' });
        
        try {
          const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          if (!response.ok) {
            set({ isLoading: false, sessionStatus: 'unauthenticated' });
            return { success: false, error: data.error || 'Login failed' };
          }

          set({ 
            admin: data.admin, 
            token: data.token,
            isLoading: false,
            sessionStatus: 'authenticated',
          });

          return { success: true };
        } catch (error) {
          set({ isLoading: false, sessionStatus: 'unauthenticated' });
          return { success: false, error: 'Network error occurred' };
        }
      },

      verifyToken: async () => {
        set({ sessionStatus: 'checking' });
        try {
          const response = await fetch('/api/admin/verify', {
            credentials: 'same-origin',
          });

          if (!response.ok) {
            set({ admin: null, token: null, sessionStatus: 'unauthenticated' });
            return false;
          }

          const data = await response.json();
          set({ admin: data.admin, token: 'cookie-session', sessionStatus: 'authenticated' });
          return true;
        } catch (error) {
          set({ admin: null, token: null, sessionStatus: 'unauthenticated' });
          return false;
        }
      },
    }),
    {
      name: 'admin-store',
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  )
);
