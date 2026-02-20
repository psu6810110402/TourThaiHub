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
  softDeleteTour: async (tourId: string) => {
    const response = await api.patch(`/tours/${tourId}/soft-delete`);
    return response.data;
  },
  massCancelSchedule: async (scheduleId: string, reason: string) => {
    const response = await api.post(`/schedules/${scheduleId}/mass-cancel`, { reason });
    return response.data;
  }
};
