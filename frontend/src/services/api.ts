import axios, { AxiosInstance, AxiosError } from 'axios';
import { fetchAuthSession } from 'aws-amplify/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * API Client Service
 * 
 * Handles all HTTP requests to the backend API with authentication.
 * All requests automatically include the user's JWT token in the Authorization header,
 * enabling user-specific data queries and personalized responses from the backend.
 */
class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      async (config) => {
        try {
          console.log('Fetching auth session...');
          const session = await fetchAuthSession();
          console.log('Auth session:', session);
          const token = session.tokens?.idToken?.toString();
          console.log('Token exists:', !!token);
          
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('Authorization header set');
          } else {
            console.warn('No auth token available');
          }
        } catch (error) {
          console.error('Error fetching auth session:', error);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Redirect to login on authentication error
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Clients API
  async getClients(status?: string) {
    const params = status ? { status } : {};
    const response = await this.api.get('/clients', { params });
    return response.data.clients || response.data;
  }

  async getClient(clientId: string) {
    const response = await this.api.get(`/clients/${clientId}`);
    return response.data;
  }

  async getClientMetrics(clientId: string) {
    const response = await this.api.get(`/clients/${clientId}/metrics`);
    return response.data;
  }

  async createClient(data: unknown) {
    const response = await this.api.post('/clients', data);
    return response.data;
  }

  async updateClient(clientId: string, data: unknown) {
    const response = await this.api.put(`/clients/${clientId}`, data);
    return response.data;
  }

  async deleteClient(clientId: string) {
    const response = await this.api.delete(`/clients/${clientId}`);
    return response.data;
  }

  // Budgets API
  async getBudgets(month?: string, department?: string) {
    const params: Record<string, string> = {};
    if (month) params.month = month;
    if (department) params.department = department;
    const response = await this.api.get('/budgets', { params });
    return response.data.budgets || response.data;
  }

  async getBudget(budgetId: string) {
    const response = await this.api.get(`/budgets/${budgetId}`);
    return response.data;
  }

  async createBudget(data: unknown) {
    const response = await this.api.post('/budgets', data);
    return response.data;
  }

  async updateBudget(budgetId: string, data: unknown) {
    const response = await this.api.put(`/budgets/${budgetId}`, data);
    return response.data;
  }

  // Software API
  async getSoftware(clientId?: string) {
    const params = clientId ? { clientId } : {};
    const response = await this.api.get('/software', { params });
    return response.data.licenses || response.data;
  }

  async createSoftware(data: unknown) {
    const response = await this.api.post('/software', data);
    return response.data;
  }

  // Forecast API
  async getForecast(type: 'spending' | 'revenue' = 'spending', months: number = 3) {
    const response = await this.api.get('/forecast', {
      params: { type, months },
    });
    return response.data;
  }

  // Insights API
  async getInsights(type?: string, severity?: string) {
    const params: Record<string, string> = {};
    if (type) params.type = type;
    if (severity) params.severity = severity;
    const response = await this.api.get('/insights', { params });
    return response.data;
  }

  async generateInsights() {
    const response = await this.api.post('/insights');
    return response.data;
  }

  // Reports API
  async generateReport(type: string) {
    const response = await this.api.post('/reports', { type });
    return response.data;
  }

  async getReports() {
    const response = await this.api.get('/reports');
    return response.data;
  }

  // User Profile / Onboarding API
  async saveOnboardingData(data: unknown) {
    const response = await this.api.post('/user/onboarding', data);
    return response.data;
  }

  async getUserProfile() {
    const response = await this.api.get('/user/profile');
    return response.data;
  }

  async updateUserProfile(data: unknown) {
    const response = await this.api.put('/user/profile', data);
    return response.data;
  }
}

export default new ApiService();
