import axios from 'axios';

// Backend API configuration
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('supabase.auth.token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('supabase.auth.token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (email: string, password: string, fullName: string) =>
    api.post('/auth/register', { email, password, fullName }),
  
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  logout: () =>
    api.post('/auth/logout'),
  
  getProfile: () =>
    api.get('/auth/profile'),
};

// Portfolio API
export const portfolioApi = {
  getPortfolio: () =>
    api.get('/portfolio'),
  
  addToPortfolio: (symbol: string, quantity: number, buyPrice: number, currentPrice?: number) =>
    api.post('/portfolio', { symbol, quantity, buyPrice, currentPrice }),
  
  updatePortfolioItem: (id: string, data: { quantity?: number; buyPrice?: number; currentPrice?: number }) =>
    api.put(`/portfolio/${id}`, data),
  
  removeFromPortfolio: (id: string) =>
    api.delete(`/portfolio/${id}`),
  
  getPortfolioSummary: () =>
    api.get('/portfolio/summary'),
};

// Alerts API
export const alertsApi = {
  getAlerts: () =>
    api.get('/alerts'),
  
  createAlert: (symbol: string, alertType: string, targetValue: number) =>
    api.post('/alerts', { symbol, alertType, targetValue }),
  
  updateAlert: (id: string, data: { targetValue?: number; isActive?: boolean }) =>
    api.put(`/alerts/${id}`, data),
  
  deleteAlert: (id: string) =>
    api.delete(`/alerts/${id}`),
};

// Watchlist API
export const watchlistApi = {
  getWatchlist: () =>
    api.get('/watchlist'),
  
  addToWatchlist: (symbol: string, name?: string) =>
    api.post('/watchlist', { symbol, name }),
  
  removeFromWatchlist: (id: string) =>
    api.delete(`/watchlist/${id}`),
};

// Market Data API
export const marketApi = {
  getStockQuote: (symbol: string) =>
    api.get(`/market/quote/${symbol}`),
  
  getMultipleQuotes: (symbols: string[]) =>
    api.get(`/market/quotes?symbols=${symbols.join(',')}`),
  
  getMarketOverview: () =>
    api.get('/market/overview'),
  
  searchStocks: (query: string) =>
    api.get(`/market/search?query=${query}`),
};

// Health check
export const healthCheck = () =>
  api.get('/health');

export default api;