import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  status: 'INCOMPLETE' | 'ACTIVE' | 'BANNED';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

// ✅ เก็บแค่ user data — ไม่เก็บ token (token อยู่ใน httpOnly cookie)
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isHydrating: true,

      setUser: (user) => set({
        user,
        isAuthenticated: !!user,
      }),

      logout: async () => {
        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
          await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include',
          });
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({ user: null, isAuthenticated: false });
        }
      },

      /**
       * Auth Hydration — เรียกตอนเปิดแอป
       * ตรวจสอบว่า cookie ยังอยู่หรือไม่ โดยเรียก GET /users/me
       * ถ้า 401 = cookie หมดอายุ → logout
       */
      hydrate: async () => {
        // ถ้า Zustand persist บอกว่าไม่ได้ login อยู่ ไม่ต้อง hydrate
        if (!get().isAuthenticated) {
          set({ isHydrating: false });
          return;
        }

        set({ isHydrating: true });
        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
          const response = await fetch(`${API_BASE_URL}/users/me`, {
            credentials: 'include',
          });

          if (response.ok) {
            const result = await response.json();
            // ✅ Extract user from result.data because API returns { message: string, data: User }
            const userData = result.data;
            set({ user: userData, isAuthenticated: true });
          } else {
            // Cookie expired or invalid → clear local state
            set({ user: null, isAuthenticated: false });
          }
        } catch {
          // Network error — keep current state (offline)
        } finally {
          set({ isHydrating: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      // ✅ persist แค่ user — ไม่เก็บ token ใน localStorage
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

