import { apiRequest } from "./queryClient";

export interface CreateUrlRequest {
  originalUrl: string;
  shortCode?: string;
  validityMinutes?: number;
  tags?: string[];
}

export interface UrlStats {
  totalLinks: number;
  totalClicks: number;
  activeLinks: number;
  clickRate: number;
}

export const api = {
  urls: {
    create: async (data: CreateUrlRequest) => {
      const response = await apiRequest("POST", "/api/urls", data);
      return response.json();
    },
    
    getAll: async () => {
      const response = await apiRequest("GET", "/api/urls");
      return response.json();
    },
    
    getById: async (id: string) => {
      const response = await apiRequest("GET", `/api/urls/${id}`);
      return response.json();
    },
    
    delete: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/urls/${id}`);
      return response.json();
    },
    
    getAnalytics: async (id: string) => {
      const response = await apiRequest("GET", `/api/urls/${id}/analytics`);
      return response.json();
    },
    
    redirect: async (shortCode: string) => {
      const response = await apiRequest("GET", `/api/redirect/${shortCode}`);
      return response.json();
    },
  },
  
  stats: {
    getDashboard: async (): Promise<UrlStats> => {
      const response = await apiRequest("GET", "/api/stats");
      return response.json();
    },
  },
  
  logs: {
    get: async (params?: { level?: string; action?: string; limit?: number }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      const response = await apiRequest("GET", `/api/logs${queryString ? `?${queryString}` : ''}`);
      return response.json();
    },
  },
};
