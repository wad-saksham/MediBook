import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Clock, Shield, ArrowRight, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { doctorsApi, appointmentsApi } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HomePage: React.FC = () => {
  const { auth } = useApp();
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalAppointments: 0,
    upcomingAppointments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [doctors, appointments, upcoming] = await Promise.all([
          doctorsApi.getAll(),
          appointmentsApi.getStats(),
          appointmentsApi.getUpcoming(5)
        ]);

        setStats({
          totalDoctors: doctors.length,
          totalAppointments: appointments.total_appointments,
          upcomingAppointments: upcoming.length
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const features = [
    {
      icon: Calendar,
      title: 'Easy Booking',
      description: 'Book appointments with your preferred doctors in just a few clicks.'
    },
    {
      icon: Clock,
      title: 'Real-time Availability',
      description: 'See real-time doctor availability and choose the best time slot.'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your health information is protected with enterprise-grade security.'
    },
    {
      icon: Users,
      title: 'Expert Doctors',
      description: 'Access to qualified healthcare professionals across specializations.'
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            Your Health,{' '}
            <span className="text-blue-600">Our Priority</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Book appointments with qualified doctors, manage your healthcare schedule, 
            and get the care you deserve - all in one place.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/doctors"
            className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Book Appointment
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
          
          {!auth.isAuthenticated && (
            <Link
              to="/register"
              className="inline-flex items-center px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Get Started
            </Link>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold text-blue-600">{stats.totalDoctors}+</div>
          <div className="text-gray-600">Expert Doctors</div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold text-green-600">{stats.totalAppointments}+</div>
          <div className="text-gray-600">Appointments Booked</div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold text-purple-600">{stats.upcomingAppointments}</div>
          <div className="text-gray-600">Upcoming Today</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">
            Why Choose HealthBook?
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We make healthcare accessible, convenient, and secure for everyone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full">
                <feature.icon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      {auth.isAuthenticated && (
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back, {auth.user?.username}!
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
              <Link
                to="/doctors"
                className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Calendar className="mr-2 w-5 h-5" />
                Book New Appointment
              </Link>
              
              <Link
                to="/appointments"
                className="flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Clock className="mr-2 w-5 h-5" />
                View Appointments
              </Link>
            </div>

            {auth.user?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                <Shield className="mr-2 w-5 h-5" />
                Admin Dashboard
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">
            What Our Patients Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: 'Sarah Johnson',
              role: 'Patient',
              content: 'HealthBook made it so easy to find and book an appointment with a cardiologist. The process was smooth and the doctor was excellent.',
              rating: 5
            },
            {
              name: 'Michael Chen',
              role: 'Patient',
              content: 'I love how I can see real-time availability and book appointments instantly. No more waiting on hold!',
              rating: 5
            },
            {
              name: 'Emily Rodriguez',
              role: 'Patient',
              content: 'The platform is user-friendly and secure. I feel confident booking my family\'s appointments here.',
              rating: 5
            }
          ].map((testimonial, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
              <div className="flex items-center space-x-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 italic">
                "{testimonial.content}"
              </p>
              <div>
                <div className="font-semibold text-gray-900">{testimonial.name}</div>
                <div className="text-sm text-gray-500">{testimonial.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 rounded-lg text-white text-center p-12 space-y-6">
        <h2 className="text-3xl font-bold">
          Ready to Take Control of Your Health?
        </h2>
        <p className="text-blue-100 max-w-2xl mx-auto">
          Join thousands of patients who trust HealthBook for their healthcare needs. 
          Book your first appointment today.
        </p>
        <Link
          to="/doctors"
          className="inline-flex items-center px-8 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
        >
          Get Started Now
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </section>
    </div>
  );
};

export default HomePage;