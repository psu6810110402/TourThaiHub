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
  getBookings: async (params?: { page?: number; limit?: number; status?: string; paymentStatus?: string; search?: string; tourId?: string; scheduleId?: string; todayOnly?: boolean }) => {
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
  cancelBooking: async (bookingId: string, data: { version: number; reason: string }) => {
    const response = await api.post(`/bookings/${bookingId}/admin-cancel`, data);
    return response.data;
  },
  hardDeleteBooking: async (bookingId: string) => {
    const response = await api.post(`/bookings/${bookingId}/hard-delete`);
    return response.data;
  },
  getPendingVerification: async () => {
    const response = await api.get('/bookings/pending-verification');
    return response.data;
  },

  // Tours & Schedules Methods
  getTours: async (params?: { search?: string; limit?: number; page?: number; all?: boolean; category?: string; sortBy?: string; type?: string }) => {
    const response = await api.get('/tours', { params: { limit: 100, ...params } });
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
  cloneTour: async (tourId: string) => {
    const response = await api.post(`/tours/${tourId}/clone`);
    return response.data;
  },
  cloneTourWithData: async (tourId: string, data: any) => {
    const response = await api.post(`/tours/${tourId}/clone-custom`, data);
    return response.data;
  },
  removeImages: async (tourId: string, imageUrls: string[]) => {
    const response = await api.patch(`/tours/${tourId}/remove-images`, { imageUrls });
    return response.data;
  },
  getTourBookings: async (tourId: string) => {
    const response = await api.get(`/tours/${tourId}/bookings`);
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

  // Schedule Attendees (Paginated — กัน N+1)
  getScheduleAttendees: async (scheduleId: string, params?: { page?: number; limit?: number }) => {
    const response = await api.get(`/admin/schedules/${scheduleId}/attendees`, { params });
    return response.data;
  },

  // Update Attendee (Admin Edit)
  updateAttendee: async (attendeeId: string, data: { firstName?: string; lastName?: string; gender?: string; dateOfBirth?: string; allergyId?: string | null }) => {
    const response = await api.patch(`/admin/attendees/${attendeeId}`, data);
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
  getNotifications: async () => {
    const response = await api.get('/admin/notifications');
    return response.data;
  },
  createSchedule: async (data: {
    tourId: string;
    startDate: string;
    endDate?: string;
    timeSlotName?: string;
    startTime?: string;
    endTime?: string;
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
