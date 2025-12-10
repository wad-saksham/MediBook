import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  AppContextType, 
  AuthState, 
  Doctor, 
  TimeSlot, 
  Appointment,
  CreateDoctorData,
  CreateTimeSlotData,
  CreateAppointmentData,
  UpdateAppointmentStatusData,
  AppointmentFilters,
  DoctorFilters,
  User
} from '../types';
import { authApi, doctorsApi, appointmentsApi } from '../services/api';
import toast from 'react-hot-toast';

// Initial state
interface AppState {
  auth: AuthState;
  doctors: Doctor[];
  selectedDoctor: Doctor | null;
  timeSlots: TimeSlot[];
  appointments: Appointment[];
  selectedAppointment: Appointment | null;
  isLoading: boolean;
  loadingDoctors: boolean;
  loadingTimeSlots: boolean;
  loadingAppointments: boolean;
  error: string | null;
}

const initialState: AppState = {
  auth: {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  },
  doctors: [],
  selectedDoctor: null,
  timeSlots: [],
  appointments: [],
  selectedAppointment: null,
  isLoading: false,
  loadingDoctors: false,
  loadingTimeSlots: false,
  loadingAppointments: false,
  error: null,
};

// Action types
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_AUTH_LOADING'; payload: boolean }
  | { type: 'SET_AUTH_USER'; payload: { user: User; token: string } }
  | { type: 'CLEAR_AUTH' }
  | { type: 'SET_DOCTORS_LOADING'; payload: boolean }
  | { type: 'SET_DOCTORS'; payload: Doctor[] }
  | { type: 'SET_SELECTED_DOCTOR'; payload: Doctor | null }
  | { type: 'ADD_DOCTOR'; payload: Doctor }
  | { type: 'UPDATE_DOCTOR'; payload: Doctor }
  | { type: 'REMOVE_DOCTOR'; payload: number }
  | { type: 'SET_TIME_SLOTS_LOADING'; payload: boolean }
  | { type: 'SET_TIME_SLOTS'; payload: TimeSlot[] }
  | { type: 'ADD_TIME_SLOTS'; payload: TimeSlot[] }
  | { type: 'SET_APPOINTMENTS_LOADING'; payload: boolean }
  | { type: 'SET_APPOINTMENTS'; payload: Appointment[] }
  | { type: 'SET_SELECTED_APPOINTMENT'; payload: Appointment | null }
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: Appointment }
  | { type: 'REMOVE_APPOINTMENT'; payload: number };

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_AUTH_LOADING':
      return { ...state, auth: { ...state.auth, isLoading: action.payload } };
    
    case 'SET_AUTH_USER':
      return {
        ...state,
        auth: {
          user: action.payload.user,
          token: action.payload.token,
          isAuthenticated: true,
          isLoading: false,
        },
      };
    
    case 'CLEAR_AUTH':
      return {
        ...state,
        auth: {
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        },
      };
    
    case 'SET_DOCTORS_LOADING':
      return { ...state, loadingDoctors: action.payload };
    
    case 'SET_DOCTORS':
      return { ...state, doctors: action.payload };
    
    case 'SET_SELECTED_DOCTOR':
      return { ...state, selectedDoctor: action.payload };
    
    case 'ADD_DOCTOR':
      return { ...state, doctors: [...state.doctors, action.payload] };
    
    case 'UPDATE_DOCTOR':
      return {
        ...state,
        doctors: state.doctors.map(doctor =>
          doctor.id === action.payload.id ? action.payload : doctor
        ),
      };
    
    case 'REMOVE_DOCTOR':
      return {
        ...state,
        doctors: state.doctors.filter(doctor => doctor.id !== action.payload),
      };
    
    case 'SET_TIME_SLOTS_LOADING':
      return { ...state, loadingTimeSlots: action.payload };
    
    case 'SET_TIME_SLOTS':
      return { ...state, timeSlots: action.payload };
    
    case 'ADD_TIME_SLOTS':
      return { ...state, timeSlots: [...state.timeSlots, ...action.payload] };
    
    case 'SET_APPOINTMENTS_LOADING':
      return { ...state, loadingAppointments: action.payload };
    
    case 'SET_APPOINTMENTS':
      return { ...state, appointments: action.payload };
    
    case 'SET_SELECTED_APPOINTMENT':
      return { ...state, selectedAppointment: action.payload };
    
    case 'ADD_APPOINTMENT':
      return { ...state, appointments: [...state.appointments, action.payload] };
    
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map(appointment =>
          appointment.id === action.payload.id ? action.payload : appointment
        ),
      };
    
    case 'REMOVE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter(appointment => appointment.id !== action.payload),
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize auth from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          dispatch({ type: 'SET_AUTH_USER', payload: { user, token } });
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      
      dispatch({ type: 'SET_AUTH_LOADING', payload: false });
    };

    initializeAuth();
  }, []);

  // Auth functions
  const login = async (email: string, password: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const result = await authApi.login({ email, password });
      
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      dispatch({ type: 'SET_AUTH_USER', payload: result });
      toast.success('Login successful!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const mockLogin = async (role: 'admin' | 'patient'): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const result = await authApi.mockLogin({ role });
      
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      dispatch({ type: 'SET_AUTH_USER', payload: result });
      toast.success(`Logged in as ${role}!`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Mock login failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch({ type: 'CLEAR_AUTH' });
    toast.success('Logged out successfully!');
  };

  // Doctor functions
  const fetchDoctors = async (filters?: DoctorFilters): Promise<void> => {
    try {
      dispatch({ type: 'SET_DOCTORS_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const doctors = await doctorsApi.getAll(filters);
      dispatch({ type: 'SET_DOCTORS', payload: doctors });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch doctors';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
    } finally {
      dispatch({ type: 'SET_DOCTORS_LOADING', payload: false });
    }
  };

  const fetchDoctorById = async (id: number): Promise<Doctor | null> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const doctor = await doctorsApi.getById(id);
      dispatch({ type: 'SET_SELECTED_DOCTOR', payload: doctor });
      return doctor;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch doctor';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      return null;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createDoctor = async (data: CreateDoctorData): Promise<Doctor> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const doctor = await doctorsApi.create(data);
      dispatch({ type: 'ADD_DOCTOR', payload: doctor });
      toast.success('Doctor created successfully!');
      return doctor;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create doctor';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateDoctor = async (id: number, data: CreateDoctorData): Promise<Doctor> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const doctor = await doctorsApi.update(id, data);
      dispatch({ type: 'UPDATE_DOCTOR', payload: doctor });
      toast.success('Doctor updated successfully!');
      return doctor;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update doctor';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteDoctor = async (id: number): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      await doctorsApi.delete(id);
      dispatch({ type: 'REMOVE_DOCTOR', payload: id });
      toast.success('Doctor deleted successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete doctor';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Time slot functions
  const fetchTimeSlots = async (doctorId?: number, date?: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_TIME_SLOTS_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      let timeSlots: TimeSlot[];
      if (doctorId) {
        timeSlots = await doctorsApi.getTimeSlots(doctorId, date);
      } else {
        // Fetch all time slots (would need a separate endpoint)
        timeSlots = [];
      }
      
      dispatch({ type: 'SET_TIME_SLOTS', payload: timeSlots });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch time slots';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
    } finally {
      dispatch({ type: 'SET_TIME_SLOTS_LOADING', payload: false });
    }
  };

  const createTimeSlots = async (doctorId: number, slots: CreateTimeSlotData[]): Promise<TimeSlot[]> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const timeSlots = await doctorsApi.createTimeSlots(doctorId, slots);
      dispatch({ type: 'ADD_TIME_SLOTS', payload: timeSlots });
      toast.success(`Created ${timeSlots.length} time slots successfully!`);
      return timeSlots;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create time slots';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Appointment functions
  const fetchAppointments = async (filters?: AppointmentFilters): Promise<void> => {
    try {
      dispatch({ type: 'SET_APPOINTMENTS_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const appointments = await appointmentsApi.getAll(filters);
      dispatch({ type: 'SET_APPOINTMENTS', payload: appointments });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch appointments';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
    } finally {
      dispatch({ type: 'SET_APPOINTMENTS_LOADING', payload: false });
    }
  };

  const fetchAppointmentById = async (id: number): Promise<Appointment | null> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const appointment = await appointmentsApi.getById(id);
      dispatch({ type: 'SET_SELECTED_APPOINTMENT', payload: appointment });
      return appointment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch appointment';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      return null;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createAppointment = async (data: CreateAppointmentData): Promise<Appointment> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const appointment = await appointmentsApi.create(data);
      dispatch({ type: 'ADD_APPOINTMENT', payload: appointment });
      toast.success('Appointment booked successfully!');
      return appointment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to book appointment';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateAppointmentStatus = async (id: number, data: UpdateAppointmentStatusData): Promise<Appointment> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const appointment = await appointmentsApi.updateStatus(id, data);
      dispatch({ type: 'UPDATE_APPOINTMENT', payload: appointment });
      toast.success(`Appointment status updated to ${data.status}!`);
      return appointment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update appointment status';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const cancelAppointment = async (id: number, reason?: string): Promise<Appointment> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const appointment = await appointmentsApi.cancel(id, reason);
      dispatch({ type: 'UPDATE_APPOINTMENT', payload: appointment });
      toast.success('Appointment cancelled successfully!');
      return appointment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to cancel appointment';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearError = (): void => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const contextValue: AppContextType = {
    // Auth
    auth: state.auth,
    login,
    mockLogin,
    logout,
    
    // Doctors
    doctors: state.doctors,
    selectedDoctor: state.selectedDoctor,
    loadingDoctors: state.loadingDoctors,
    fetchDoctors,
    fetchDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    
    // Time Slots
    timeSlots: state.timeSlots,
    loadingTimeSlots: state.loadingTimeSlots,
    fetchTimeSlots,
    createTimeSlots,
    
    // Appointments
    appointments: state.appointments,
    selectedAppointment: state.selectedAppointment,
    loadingAppointments: state.loadingAppointments,
    fetchAppointments,
    fetchAppointmentById,
    createAppointment,
    updateAppointmentStatus,
    cancelAppointment,
    
    // UI State
    isLoading: state.isLoading,
    error: state.error,
    clearError,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;