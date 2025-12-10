import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  ApiResponse, 
  ApiError, 
  Doctor, 
  CreateDoctorData,
  TimeSlot,
  CreateTimeSlotData,
  Appointment,
  CreateAppointmentData,
  UpdateAppointmentStatusData,
  AppointmentFilters,
  DoctorFilters,
  AppointmentStats,
  LoginFormData,
  RegisterFormData,
  MockLoginFormData,
  User
} from '../types';

// Create axios instance with base configuration
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Helper function to handle API responses
const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  if (response.data.success) {
    return response.data.data;
  }
  throw new Error(response.data.message || 'API request failed');
};

// Helper function to handle API errors
const handleApiError = (error: any): never => {
  if (error.response?.data) {
    const apiError: ApiError = error.response.data;
    throw new Error(apiError.message || apiError.error || 'API request failed');
  }
  throw new Error(error.message || 'Network error occurred');
};

// Authentication API
export const authApi = {
  login: async (data: LoginFormData): Promise<{ user: User; token: string }> => {
    try {
      const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  register: async (data: RegisterFormData): Promise<{ user: User; token: string }> => {
    try {
      const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  mockLogin: async (data: MockLoginFormData): Promise<{ user: User; token: string }> => {
    try {
      const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/mock-login', data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getProfile: async (): Promise<User> => {
    try {
      const response = await api.get<ApiResponse<User>>('/auth/profile');
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  verifyToken: async (): Promise<User> => {
    try {
      const response = await api.get<ApiResponse<User>>('/auth/verify');
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },
};

// Doctors API
export const doctorsApi = {
  getAll: async (filters?: DoctorFilters): Promise<Doctor[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      
      const response = await api.get<ApiResponse<Doctor[]>>(`/doctors?${params.toString()}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getById: async (id: number): Promise<Doctor> => {
    try {
      const response = await api.get<ApiResponse<Doctor>>(`/doctors/${id}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  create: async (data: CreateDoctorData): Promise<Doctor> => {
    try {
      const response = await api.post<ApiResponse<Doctor>>('/doctors', data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  update: async (id: number, data: CreateDoctorData): Promise<Doctor> => {
    try {
      const response = await api.put<ApiResponse<Doctor>>(`/doctors/${id}`, data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  delete: async (id: number): Promise<Doctor> => {
    try {
      const response = await api.delete<ApiResponse<Doctor>>(`/doctors/${id}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getAvailable: async (startDate: string, endDate: string): Promise<Doctor[]> => {
    try {
      const response = await api.get<ApiResponse<Doctor[]>>(`/doctors/available?startDate=${startDate}&endDate=${endDate}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getTimeSlots: async (id: number, date?: string): Promise<TimeSlot[]> => {
    try {
      const params = date ? `?date=${date}` : '';
      const response = await api.get<ApiResponse<TimeSlot[]>>(`/doctors/${id}/time-slots${params}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  createTimeSlots: async (id: number, slots: CreateTimeSlotData[]): Promise<TimeSlot[]> => {
    try {
      const response = await api.post<ApiResponse<TimeSlot[]>>(`/doctors/${id}/time-slots`, { slots });
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },
};

// Appointments API
export const appointmentsApi = {
  getAll: async (filters?: AppointmentFilters): Promise<Appointment[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.doctorId) params.append('doctorId', filters.doctorId.toString());
      if (filters?.patientEmail) params.append('patientEmail', filters.patientEmail);
      if (filters?.date) params.append('date', filters.date);
      
      const response = await api.get<ApiResponse<Appointment[]>>(`/appointments?${params.toString()}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getById: async (id: number): Promise<Appointment> => {
    try {
      const response = await api.get<ApiResponse<Appointment>>(`/appointments/${id}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  create: async (data: CreateAppointmentData): Promise<Appointment> => {
    try {
      const response = await api.post<ApiResponse<Appointment>>('/appointments', data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  updateStatus: async (id: number, data: UpdateAppointmentStatusData): Promise<Appointment> => {
    try {
      const response = await api.put<ApiResponse<Appointment>>(`/appointments/${id}/status`, data);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  cancel: async (id: number, reason?: string): Promise<Appointment> => {
    try {
      const response = await api.put<ApiResponse<Appointment>>(`/appointments/${id}/cancel`, { reason });
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  delete: async (id: number): Promise<Appointment> => {
    try {
      const response = await api.delete<ApiResponse<Appointment>>(`/appointments/${id}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getByPatientEmail: async (email: string): Promise<Appointment[]> => {
    try {
      const response = await api.get<ApiResponse<Appointment[]>>(`/appointments/patient/${email}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getUpcoming: async (limit?: number): Promise<Appointment[]> => {
    try {
      const params = limit ? `?limit=${limit}` : '';
      const response = await api.get<ApiResponse<Appointment[]>>(`/appointments/upcoming${params}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  getStats: async (doctorId?: number): Promise<AppointmentStats> => {
    try {
      const params = doctorId ? `?doctorId=${doctorId}` : '';
      const response = await api.get<ApiResponse<AppointmentStats>>(`/appointments/stats${params}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },

  expirePending: async (): Promise<Appointment[]> => {
    try {
      const response = await api.post<ApiResponse<Appointment[]>>('/appointments/expire-pending');
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },
};

// Time Slots API (standalone)
export const timeSlotsApi = {
  getAll: async (doctorId?: number, date?: string): Promise<TimeSlot[]> => {
    try {
      const params = new URLSearchParams();
      if (doctorId) params.append('doctorId', doctorId.toString());
      if (date) params.append('date', date);
      
      const response = await api.get<ApiResponse<TimeSlot[]>>(`/time-slots?${params.toString()}`);
      return handleApiResponse(response);
    } catch (error) {
      handleApiError(error);
    }
  },
};

export default api;