import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  },
);

export interface SearchFilters {
  category?: string;
  sort_by?: string;
  min_price?: number;
  max_price?: number;
  fresh?: boolean;
}

export const searchAPI = {
  search: (q: string, filters?: SearchFilters) =>
    api.get('/search', { params: { q, ...filters } }),

  autocomplete: (q: string) => api.get('/autocomplete', { params: { q } }),
};

export const dealsAPI = {
  getDeals: (filters?: Record<string, unknown>) =>
    api.get('/deals', { params: filters }),
};

export const compareAPI = {
  compare: (productIds: string[]) =>
    api.get('/compare', { params: { product_ids: productIds.join(',') } }),
};

export default api;
