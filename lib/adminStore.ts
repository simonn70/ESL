'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: Record<string, Record<string, boolean>>;
  lastLogin?: string;
}

interface AdminState {
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  setAdmin: (admin: Admin) => void;
  setToken: (token: string) => void;
  setLoading: (loading: boolean) => void;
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

      setAdmin: (admin) => set({ admin }),
      setToken: (token) => set({ token }),
      setLoading: (loading) => set({ isLoading: loading }),

      logout: () => {
        set({ admin: null, token: null });
        // Clear from localStorage
        localStorage.removeItem('admin-store');
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        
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
            return { success: false, error: data.error || 'Login failed' };
          }

          set({ 
            admin: data.admin, 
            token: data.token,
            isLoading: false 
          });

          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: 'Network error occurred' };
        }
      },

      verifyToken: async () => {
        const { token } = get();
        if (!token) return false;

        try {
          const response = await fetch('/api/admin/verify', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            set({ admin: null, token: null });
            return false;
          }

          const data = await response.json();
          set({ admin: data.admin });
          return true;
        } catch (error) {
          set({ admin: null, token: null });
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
    }
  )
);
