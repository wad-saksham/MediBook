import React from 'react';
import { Routes, Route } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">Manage doctors, appointments, and system settings</p>
      </div>
      
      <Routes>
        <Route path="/" element={<AdminHome />} />
        <Route path="/doctors" element={<AdminDoctors />} />
        <Route path="/appointments" element={<AdminAppointments />} />
        <Route path="/analytics" element={<AdminAnalytics />} />
      </Routes>
    </div>
  );
};

const AdminHome: React.FC = () => (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
    <h2 className="text-xl font-semibold text-blue-900 mb-4">
      🚧 Admin Dashboard Under Construction
    </h2>
    <p className="text-blue-800">
      This will include:
      <br />• Doctor management (create, update, delete doctors)
      <br />• Time slot management (create schedules for doctors)
      <br />• Appointment management (view all appointments, update status)
      <br />• Analytics and statistics
      <br />• System settings
    </p>
  </div>
);

const AdminDoctors: React.FC = () => (
  <div>Admin Doctors Management - Under Construction</div>
);

const AdminAppointments: React.FC = () => (
  <div>Admin Appointments Management - Under Construction</div>
);

const AdminAnalytics: React.FC = () => (
  <div>Admin Analytics - Under Construction</div>
);

export default AdminDashboard;