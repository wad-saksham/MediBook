// User and Authentication Types
export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'patient';
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Doctor Types
export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  email: string;
  phone?: string;
  created_at: string;
  updated_at?: string;
  total_slots?: number;
  available_slots?: number;
  time_slots?: TimeSlot[];
}

export interface CreateDoctorData {
  name: string;
  specialization: string;
  email: string;
  phone?: string;
}

// Time Slot Types
export interface TimeSlot {
  id: number;
  doctor_id: number;
  start_time: string;
  end_time: string;
  max_patients: number;
  is_available: boolean;
  created_at: string;
  doctor_name?: string;
  specialization?: string;
  booked_appointments?: number;
  available_spots?: number;
}

export interface CreateTimeSlotData {
  start_time: string;
  end_time: string;
  max_patients: number;
}

// Appointment Types
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';

export interface Appointment {
  id: number;
  time_slot_id: number;
  patient_name: string;
  patient_email: string;
  patient_phone?: string;
  status: AppointmentStatus;
  booking_time: string;
  confirmed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  start_time: string;
  end_time: string;
  doctor_name: string;
  specialization: string;
  doctor_email: string;
  doctor_phone?: string;
}

export interface CreateAppointmentData {
  time_slot_id: number;
  patient_name: string;
  patient_email: string;
  patient_phone?: string;
  notes?: string;
}

export interface UpdateAppointmentStatusData {
  status: AppointmentStatus;
  notes?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface ApiError {
  success: false;
  error: string;
  message: string;
  details?: any[];
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  role?: 'admin' | 'patient';
}

export interface MockLoginFormData {
  role: 'admin' | 'patient';
}

// Filter and Search Types
export interface AppointmentFilters {
  status?: AppointmentStatus;
  doctorId?: number;
  patientEmail?: string;
  date?: string;
}

export interface DoctorFilters {
  search?: string;
  specialization?: string;
}

// Statistics Types
export interface AppointmentStats {
  total_appointments: number;
  confirmed: number;
  pending: number;
  failed: number;
  cancelled: number;
}

// Context Types
export interface AppContextType {
  // Auth
  auth: AuthState;
  login: (email: string, password: string) => Promise<void>;
  mockLogin: (role: 'admin' | 'patient') => Promise<void>;
  logout: () => void;
  
  // Doctors
  doctors: Doctor[];
  selectedDoctor: Doctor | null;
  loadingDoctors: boolean;
  fetchDoctors: (filters?: DoctorFilters) => Promise<void>;
  fetchDoctorById: (id: number) => Promise<Doctor | null>;
  createDoctor: (data: CreateDoctorData) => Promise<Doctor>;
  updateDoctor: (id: number, data: CreateDoctorData) => Promise<Doctor>;
  deleteDoctor: (id: number) => Promise<void>;
  
  // Time Slots
  timeSlots: TimeSlot[];
  loadingTimeSlots: boolean;
  fetchTimeSlots: (doctorId?: number, date?: string) => Promise<void>;
  createTimeSlots: (doctorId: number, slots: CreateTimeSlotData[]) => Promise<TimeSlot[]>;
  
  // Appointments
  appointments: Appointment[];
  selectedAppointment: Appointment | null;
  loadingAppointments: boolean;
  fetchAppointments: (filters?: AppointmentFilters) => Promise<void>;
  fetchAppointmentById: (id: number) => Promise<Appointment | null>;
  createAppointment: (data: CreateAppointmentData) => Promise<Appointment>;
  updateAppointmentStatus: (id: number, data: UpdateAppointmentStatusData) => Promise<Appointment>;
  cancelAppointment: (id: number, reason?: string) => Promise<Appointment>;
  
  // UI State
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

// Component Props Types
export interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface ErrorMessageProps {
  message: string;
  onClose?: () => void;
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  children?: React.ReactNode;
}