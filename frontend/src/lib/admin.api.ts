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
  }
};
