// Auth helper functions (cookie-based — token is in httpOnly cookie, not accessible from JS)

import { useAuthStore } from '@/stores/authStore';

/**
 * ตรวจสอบว่า user login อยู่หรือไม่
 * ใช้ isAuthenticated จาก Zustand store (ไม่ใช่ token — token อยู่ใน httpOnly cookie)
 */
export const isAuthenticated = (): boolean => {
  return useAuthStore.getState().isAuthenticated;
};

/**
 * ดึง user data ปัจจุบัน
 */
export const getCurrentUser = () => {
  return useAuthStore.getState().user;
};
