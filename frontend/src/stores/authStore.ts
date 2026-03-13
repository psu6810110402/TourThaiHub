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
  setUser: (user: User | null) => void;
  logout: () => void;
}

// ✅ เก็บแค่ user data — ไม่เก็บ token (token อยู่ใน httpOnly cookie)
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => set({
        user,
        isAuthenticated: !!user,
      }),

      logout: () => set({
        user: null,
        isAuthenticated: false,
      }),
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
