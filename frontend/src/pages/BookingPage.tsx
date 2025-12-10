import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  Star,
  CheckCircle,
  AlertCircle,
  Stethoscope,
  Heart,
  Brain,
  Eye,
  Bone,
  Activity,
  Baby,
  ChevronLeft,
  ChevronRight,
  Loader
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Doctor, TimeSlot, CreateAppointmentData } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    selectedDoctor, 
    timeSlots, 
    loadingTimeSlots, 
    isLoading,
    fetchDoctorById, 
    fetchTimeSlots, 
    createAppointment 
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [formData, setFormData] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    notes: ''
  });
  const [step, setStep] = useState(1); // 1: Select Time, 2: Patient Details, 3: Confirmation
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDoctorById(parseInt(id));
    }
  }, [id]);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchTimeSlots(selectedDoctor.id, selectedDate);
    }
  }, [selectedDoctor, selectedDate]);

  const getSpecializationIcon = (specialization: string) => {
    const icons: { [key: string]: any } = {
      'cardiology': Heart,
      'neurology': Brain,
      'ophthalmology': Eye,
      'orthopedics': Bone,
      'general medicine': Activity,
      'pediatrics': Baby
    };
    return icons[specialization.toLowerCase()] || Stethoscope;
  };

  const getSpecializationColor = (specialization: string) => {
    const colors: { [key: string]: string } = {
      'cardiology': 'from-red-500 to-pink-600',
      'neurology': 'from-purple-500 to-indigo-600',
      'ophthalmology': 'from-blue-500 to-cyan-600',
      'orthopedics': 'from-green-500 to-emerald-600',
      'general medicine': 'from-orange-500 to-red-600',
      'pediatrics': 'from-pink-500 to-rose-600'
    };
    return colors[specialization.toLowerCase()] || 'from-primary-500 to-primary-600';
  };

  const getDoctorInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getNextDays = (count: number) => {
    const days = [];
    for (let i = 0; i < count; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      days.push(date.toISOString().split('T')[0]);
    }
    return days;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTimeSlot) {
      toast.error('Please select a time slot');
      return;
    }

    if (!formData.patientName || !formData.patientEmail) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    
    try {
      const appointmentData: CreateAppointmentData = {
        time_slot_id: selectedTimeSlot.id,
        patient_name: formData.patientName,
        patient_email: formData.patientEmail,
        patient_phone: formData.patientPhone || undefined,
        notes: formData.notes || undefined
      };

      await createAppointment(appointmentData);
      setStep(3);
    } catch (error) {
      console.error('Error booking appointment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const availableTimeSlots = timeSlots.filter(slot => slot.is_available);

  if (!selectedDoctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white flex justify-center items-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-dark-600 font-medium">Loading doctor information...</p>
        </div>
      </div>
    );
  }

  const SpecIcon = getSpecializationIcon(selectedDoctor.specialization);
  const colorClass = getSpecializationColor(selectedDoctor.specialization);

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-dark-100 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/doctors')}
              className="flex items-center space-x-2 text-dark-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Doctors</span>
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {[1, 2, 3].map((stepNum) => (
                  <div key={stepNum} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      step >= stepNum 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-dark-200 text-dark-500'
                    }`}>
                      {step > stepNum ? <CheckCircle className="w-4 h-4" /> : stepNum}
                    </div>
                    {stepNum < 3 && (
                      <div className={`w-8 h-1 mx-2 ${
                        step > stepNum ? 'bg-primary-600' : 'bg-dark-200'
                      }`}></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctor Info Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-32">
              <div className="p-6">
                <div className="text-center space-y-4">
                  <div className={`w-24 h-24 bg-gradient-to-br ${colorClass} rounded-3xl flex items-center justify-center text-white text-2xl font-bold mx-auto shadow-glow`}>
                    {getDoctorInitials(selectedDoctor.name)}
                  </div>
                  
                  <div>
                    <h2 className="text-2xl font-display font-bold text-dark-900">
                      Dr. {selectedDoctor.name}
                    </h2>
                    
                    <div className="flex items-center justify-center space-x-2 mt-2">
                      <SpecIcon className="w-5 h-5 text-primary-600" />
                      <span className="text-primary-600 font-semibold">
                        {selectedDoctor.specialization}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-center space-x-1 mt-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-accent-orange fill-current" />
                      ))}
                      <span className="text-sm text-dark-500 ml-2">4.9 (127 reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mt-6">
                  <div className="flex items-center space-x-3 text-dark-600">
                    <Mail className="w-5 h-5 text-primary-500" />
                    <span>{selectedDoctor.email}</span>
                  </div>
                  
                  {selectedDoctor.phone && (
                    <div className="flex items-center space-x-3 text-dark-600">
                      <Phone className="w-5 h-5 text-primary-500" />
                      <span>{selectedDoctor.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-3 text-dark-600">
                    <MapPin className="w-5 h-5 text-primary-500" />
                    <span>Medical Center, Downtown</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-accent-green/10 to-green-50 rounded-xl">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent-green">
                      {selectedDoctor.available_slots || 8}
                    </div>
                    <div className="text-sm text-dark-600">Available Slots Today</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="space-y-8 animate-fade-in">
                <div className="card p-8">
                  <h3 className="text-2xl font-display font-bold text-dark-900 mb-6">
                    Select Date & Time
                  </h3>

                  {/* Date Selection */}
                  <div className="mb-8">
                    <h4 className="text-lg font-semibold text-dark-900 mb-4">Choose Date</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {getNextDays(7).map((date) => (
                        <button
                          key={date}
                          onClick={() => setSelectedDate(date)}
                          className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                            selectedDate === date
                              ? 'border-primary-500 bg-primary-50 shadow-glow'
                              : 'border-dark-200 hover:border-primary-300 hover:bg-primary-50'
                          }`}
                        >
                          <div className="text-center">
                            <div className="text-sm text-dark-500">
                              {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                            <div className="text-lg font-bold text-dark-900">
                              {new Date(date).getDate()}
                            </div>
                            <div className="text-xs text-dark-500">
                              {new Date(date).toLocaleDateString('en-US', { month: 'short' })}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div>
                    <h4 className="text-lg font-semibold text-dark-900 mb-4">
                      Available Times for {formatDate(selectedDate)}
                    </h4>
                    
                    {loadingTimeSlots ? (
                      <div className="flex justify-center py-8">
                        <LoadingSpinner size="md" />
                      </div>
                    ) : availableTimeSlots.length === 0 ? (
                      <div className="text-center py-8">
                        <Clock className="w-12 h-12 text-dark-400 mx-auto mb-4" />
                        <p className="text-dark-600">No available time slots for this date.</p>
                        <p className="text-sm text-dark-500 mt-2">Please select a different date.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {availableTimeSlots.map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => setSelectedTimeSlot(slot)}
                            className={`time-slot ${
                              selectedTimeSlot?.id === slot.id ? 'selected' : ''
                            }`}
                          >
                            <div className="text-center">
                              <div className="font-semibold">
                                {formatTime(slot.start_time)}
                              </div>
                              <div className="text-xs text-dark-500">
                                {slot.available_spots || slot.max_patients} spots left
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedTimeSlot && (
                    <div className="mt-8 p-6 bg-gradient-to-r from-primary-50 to-accent-cyan/10 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-semibold text-dark-900">Selected Appointment</h5>
                          <p className="text-dark-600">
                            {formatDate(selectedDate)} at {formatTime(selectedTimeSlot.start_time)}
                          </p>
                        </div>
                        <button
                          onClick={() => setStep(2)}
                          className="btn btn-primary"
                        >
                          Continue
                          <ChevronRight className="ml-2 w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-fade-in">
                <div className="card p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-display font-bold text-dark-900">
                      Patient Information
                    </h3>
                    <button
                      onClick={() => setStep(1)}
                      className="btn btn-ghost"
                    >
                      <ChevronLeft className="mr-2 w-4 h-4" />
                      Back
                    </button>
                  </div>

                  {/* Selected Appointment Summary */}
                  <div className="mb-8 p-6 bg-gradient-to-r from-primary-50 to-accent-cyan/10 rounded-xl">
                    <h4 className="font-semibold text-dark-900 mb-2">Appointment Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-primary-600" />
                        <span>{formatDate(selectedDate)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-primary-600" />
                        <span>{selectedTimeSlot && formatTime(selectedTimeSlot.start_time)}</span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="form-label">
                          Full Name <span className="text-accent-red">*</span>
                        </label>
                        <input
                          type="text"
                          name="patientName"
                          value={formData.patientName}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      <div>
                        <label className="form-label">
                          Email Address <span className="text-accent-red">*</span>
                        </label>
                        <input
                          type="email"
                          name="patientEmail"
                          value={formData.patientEmail}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="Enter your email"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        name="patientPhone"
                        value={formData.patientPhone}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div>
                      <label className="form-label">Additional Notes</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows={4}
                        className="form-input resize-none"
                        placeholder="Any specific concerns or notes for the doctor..."
                      />
                    </div>

                    <div className="flex items-center space-x-4 pt-6">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary flex-1"
                      >
                        {submitting ? (
                          <>
                            <Loader className="mr-2 w-4 h-4 animate-spin" />
                            Booking Appointment...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="mr-2 w-4 h-4" />
                            Confirm Booking
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-fade-in">
                <div className="card p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-accent-green to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                    <CheckCircle className="w-10 h-10 text-white" />
                  </div>

                  <h3 className="text-3xl font-display font-bold text-dark-900 mb-4">
                    Appointment Booked Successfully!
                  </h3>

                  <p className="text-dark-600 text-lg mb-8">
                    Your appointment has been confirmed. You will receive a confirmation email shortly.
                  </p>

                  <div className="bg-gradient-to-r from-primary-50 to-accent-cyan/10 rounded-xl p-6 mb-8">
                    <h4 className="font-semibold text-dark-900 mb-4">Appointment Summary</h4>
                    <div className="space-y-3 text-left">
                      <div className="flex justify-between">
                        <span className="text-dark-600">Doctor:</span>
                        <span className="font-semibold">Dr. {selectedDoctor.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-dark-600">Date:</span>
                        <span className="font-semibold">{formatDate(selectedDate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-dark-600">Time:</span>
                        <span className="font-semibold">
                          {selectedTimeSlot && formatTime(selectedTimeSlot.start_time)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-dark-600">Patient:</span>
                        <span className="font-semibold">{formData.patientName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => navigate('/appointments')}
                      className="btn btn-primary"
                    >
                      View My Appointments
                    </button>
                    
                    <button
                      onClick={() => navigate('/doctors')}
                      className="btn btn-secondary"
                    >
                      Book Another Appointment
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;