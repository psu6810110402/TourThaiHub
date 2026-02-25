import api from './api';

export const adminApi = {
  getKPIs: async () => {
    const response = await api.get('/admin/dashboard/kpis');
    return response.data;
  },
  getDemographics: async () => {
    const response = await api.get('/admin/dashboard/demographics');
    return response.data;
  },
  getPromotionFunnel: async () => {
    const response = await api.get('/admin/dashboard/promotions/funnel');
    return response.data;
  },
  
  // Bookings Methods
  getBookings: async (params?: { page?: number; limit?: number; status?: string; paymentStatus?: string; search?: string }) => {
    const response = await api.get('/bookings/admin', { params });
    return response.data;
  },
  approveBooking: async (bookingId: string, version: number) => {
    const response = await api.post(`/bookings/${bookingId}/approve`, { version });
    return response.data;
  },
  rejectBooking: async (bookingId: string, data: { version: number; reason: string }) => {
    const response = await api.post(`/bookings/${bookingId}/reject`, data);
    return response.data;
  },
  
  // Tours & Schedules Methods
  getTours: async () => {
    const response = await api.get('/tours');
    return response.data;
  },
  getTourById: async (id: string) => {
    const response = await api.get(`/tours/${id}`);
    return response.data;
  },
  softDeleteTour: async (tourId: string) => {
    const response = await api.patch(`/tours/${tourId}/soft-delete`);
    return response.data;
  },
  updateTour: async (id: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/tours/${id}`, data);
    return response.data;
  },
  massCancelSchedule: async (scheduleId: string, reason: string) => {
    const response = await api.post(`/schedules/${scheduleId}/mass-cancel`, { reason });
    return response.data;
  },

  // Promotions Methods
  getPromotions: async () => {
    const response = await api.get('/promotions');
    return response.data;
  },
  createPromotion: async (data: Record<string, unknown>) => {
    const response = await api.post('/promotions', data);
    return response.data;
  },
  togglePromotion: async (id: string) => {
    const response = await api.patch(`/promotions/${id}/toggle`);
    return response.data;
  },
  deletePromotion: async (id: string) => {
    const response = await api.patch(`/promotions/${id}/soft-delete`);
    return response.data;
  },

  // --- Users ---
  getUsers: async (params?: { page?: number; limit?: number; search?: string }) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },
  updateUserRole: async (id: string, role: string) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },
  toggleUserStatus: async (id: string) => {
    const response = await api.patch(`/admin/users/${id}/toggle`);
    return response.data;
  },
  // Audit Log Methods
  getAuditLogs: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get('/admin/audit-logs', { params });
    return response.data;
  },

  // Allergy Master Data Methods
  getAllergies: async () => {
    const response = await api.get('/admin/allergies');
    return response.data;
  },
  createAllergy: async (data: { name: string; description?: string }) => {
    const response = await api.post('/admin/allergies', data);
    return response.data;
  },
  deleteAllergy: async (id: string) => {
    const response = await api.delete(`/admin/allergies/${id}`);
    return response.data;
  },

  // --- Schedule CRUD ---
  getSchedulesByTour: async (tourId: string) => {
    const response = await api.get(`/schedules/tour/${tourId}`);
    return response.data;
  },
  createSchedule: async (data: {
    tourId: string;
    startDate: string;
    endDate?: string;
    timeSlotName?: string;
    startTime?: string;
    maxSeats: number;
    price?: number;
  }) => {
    const response = await api.post('/schedules', data);
    return response.data;
  },
  bulkCreateSchedules: async (data: {
    tourId: string;
    schedules: Array<{
      startDate: string;
      endDate?: string;
      timeSlotName?: string;
      startTime?: string;
      maxSeats: number;
      price?: number;
    }>;
  }) => {
    const response = await api.post('/schedules/bulk', data);
    return response.data;
  },
  updateSchedule: async (id: string, data: {
    startDate?: string;
    endDate?: string;
    timeSlotName?: string;
    startTime?: string;
    maxSeats?: number;
    price?: number;
    version: number;
  }) => {
    const response = await api.patch(`/schedules/${id}`, data);
    return response.data;
  },
  deleteSchedule: async (id: string) => {
    const response = await api.delete(`/schedules/${id}`);
    return response.data;
  },
};
