import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Clock, 
  Calendar,
  Stethoscope,
  Phone,
  Mail,
  Award,
  Users,
  ChevronRight,
  Heart,
  Brain,
  Eye,
  Bone,
  Activity,
  Baby
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Doctor } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DoctorsPage: React.FC = () => {
  const { doctors, loadingDoctors, fetchDoctors } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSpecialization) {
      filtered = filtered.filter(doctor =>
        doctor.specialization.toLowerCase() === selectedSpecialization.toLowerCase()
      );
    }

    setFilteredDoctors(filtered);
  }, [doctors, searchTerm, selectedSpecialization]);

  const specializations = [
    { name: 'Cardiology', icon: Heart, color: 'from-red-500 to-pink-600' },
    { name: 'Neurology', icon: Brain, color: 'from-purple-500 to-indigo-600' },
    { name: 'Ophthalmology', icon: Eye, color: 'from-blue-500 to-cyan-600' },
    { name: 'Orthopedics', icon: Bone, color: 'from-green-500 to-emerald-600' },
    { name: 'General Medicine', icon: Activity, color: 'from-orange-500 to-red-600' },
    { name: 'Pediatrics', icon: Baby, color: 'from-pink-500 to-rose-600' }
  ];

  const getSpecializationIcon = (specialization: string) => {
    const spec = specializations.find(s => 
      s.name.toLowerCase() === specialization.toLowerCase()
    );
    return spec ? spec.icon : Stethoscope;
  };

  const getSpecializationColor = (specialization: string) => {
    const spec = specializations.find(s => 
      s.name.toLowerCase() === specialization.toLowerCase()
    );
    return spec ? spec.color : 'from-primary-500 to-primary-600';
  };

  const getDoctorInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loadingDoctors) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white flex justify-center items-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-dark-600 font-medium">Finding the best doctors for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white">
      {/* Header Section */}
      <section className="bg-gradient-to-r from-primary-600 via-primary-700 to-accent-cyan text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white/90 text-sm font-medium">
              <Stethoscope className="w-4 h-4" />
              <span>Expert Healthcare Professionals</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-bold">
              Find Your Perfect <span className="text-accent-cyan">Doctor</span>
            </h1>
            
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Connect with qualified healthcare professionals across all specializations. 
              Book appointments instantly and get the care you deserve.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search and Filter Section */}
        <div className="mb-12 space-y-6">
          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-dark-400" />
            </div>
            <input
              type="text"
              placeholder="Search doctors by name or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-12 pr-4 py-4 text-lg w-full shadow-medium focus:shadow-large transition-all duration-300"
            />
          </div>

          {/* Specialization Filter */}
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2 text-dark-700">
              <Filter className="w-5 h-5" />
              <span className="font-semibold">Filter by Specialization</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setSelectedSpecialization('')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  selectedSpecialization === ''
                    ? 'bg-primary-600 text-white shadow-glow'
                    : 'bg-white text-dark-700 border border-dark-200 hover:border-primary-300 hover:bg-primary-50'
                }`}
              >
                All Specializations
              </button>
              
              {specializations.map((spec) => {
                const IconComponent = spec.icon;
                return (
                  <button
                    key={spec.name}
                    onClick={() => setSelectedSpecialization(spec.name)}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                      selectedSpecialization === spec.name
                        ? 'bg-primary-600 text-white shadow-glow'
                        : 'bg-white text-dark-700 border border-dark-200 hover:border-primary-300 hover:bg-primary-50'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{spec.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-8 text-center">
          <p className="text-dark-600 text-lg">
            Found <span className="font-bold text-primary-600">{filteredDoctors.length}</span> doctors
            {selectedSpecialization && (
              <span> in <span className="font-bold text-primary-600">{selectedSpecialization}</span></span>
            )}
            {searchTerm && (
              <span> matching "<span className="font-bold text-primary-600">{searchTerm}</span>"</span>
            )}
          </p>
        </div>

        {/* Doctors Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-dark-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-dark-400" />
            </div>
            <h3 className="text-2xl font-display font-bold text-dark-900 mb-4">
              No doctors found
            </h3>
            <p className="text-dark-600 mb-8">
              Try adjusting your search criteria or browse all available doctors.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedSpecialization('');
              }}
              className="btn btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDoctors.map((doctor, index) => {
              const SpecIcon = getSpecializationIcon(doctor.specialization);
              const colorClass = getSpecializationColor(doctor.specialization);
              
              return (
                <div 
                  key={doctor.id} 
                  className="doctor-card animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Doctor Header */}
                  <div className="p-6 border-b border-dark-100">
                    <div className="flex items-start space-x-4">
                      <div className={`w-16 h-16 bg-gradient-to-br ${colorClass} rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-glow`}>
                        {getDoctorInitials(doctor.name)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-display font-bold text-dark-900 mb-1">
                          Dr. {doctor.name}
                        </h3>
                        
                        <div className="flex items-center space-x-2 mb-2">
                          <SpecIcon className="w-4 h-4 text-primary-600" />
                          <span className="text-primary-600 font-semibold text-sm">
                            {doctor.specialization}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-accent-orange fill-current" />
                          ))}
                          <span className="text-sm text-dark-500 ml-2">4.9 (127 reviews)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Doctor Details */}
                  <div className="p-6 space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 text-dark-600">
                        <Mail className="w-4 h-4 text-primary-500" />
                        <span className="text-sm">{doctor.email}</span>
                      </div>
                      
                      {doctor.phone && (
                        <div className="flex items-center space-x-3 text-dark-600">
                          <Phone className="w-4 h-4 text-primary-500" />
                          <span className="text-sm">{doctor.phone}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-3 text-dark-600">
                        <MapPin className="w-4 h-4 text-primary-500" />
                        <span className="text-sm">Medical Center, Downtown</span>
                      </div>
                    </div>

                    {/* Availability Info */}
                    <div className="bg-gradient-to-r from-accent-green/10 to-green-50 rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-accent-green" />
                          <span className="text-sm font-semibold text-accent-green">
                            Available Today
                          </span>
                        </div>
                        <div className="text-sm text-dark-600">
                          {doctor.available_slots || 8} slots left
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary-600">
                          {doctor.total_slots || 12}
                        </div>
                        <div className="text-xs text-dark-500">Total Slots</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-accent-green">
                          {Math.floor(Math.random() * 50) + 100}
                        </div>
                        <div className="text-xs text-dark-500">Patients</div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-6 pt-0 space-y-3">
                    <Link
                      to={`/booking/${doctor.id}`}
                      className="btn btn-primary w-full text-center"
                    >
                      <Calendar className="mr-2 w-4 h-4" />
                      Book Appointment
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Link>
                    
                    <button className="btn btn-ghost w-full">
                      <Users className="mr-2 w-4 h-4" />
                      View Profile
                    </button>
                  </div>

                  {/* Badge */}
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-accent-green to-green-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-glow">
                      <Award className="w-3 h-3 inline mr-1" />
                      Verified
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="card p-12 max-w-4xl mx-auto bg-gradient-to-br from-primary-50 to-accent-cyan/10">
            <div className="space-y-6">
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto shadow-glow">
                <Stethoscope className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-3xl font-display font-bold text-dark-900">
                Can't Find the Right Doctor?
              </h2>
              
              <p className="text-dark-600 text-lg max-w-2xl mx-auto">
                Our healthcare coordinators are here to help you find the perfect specialist 
                for your specific needs. Get personalized recommendations today.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="btn btn-primary">
                  <Phone className="mr-2 w-5 h-5" />
                  Call (555) 123-4567
                </button>
                
                <button className="btn btn-secondary">
                  <Mail className="mr-2 w-5 h-5" />
                  Email Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorsPage;