import React from 'react';

const AppointmentsPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
        <p className="mt-2 text-gray-600">View and manage your appointments</p>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
        <h2 className="text-xl font-semibold text-blue-900 mb-4">
          🚧 Page Under Construction
        </h2>
        <p className="text-blue-800">
          This page will show the user's appointments with status tracking (PENDING, CONFIRMED, FAILED), 
          cancellation functionality, and appointment history. The backend API is ready and 
          this frontend component will be implemented next.
        </p>
      </div>
    </div>
  );
};

export default AppointmentsPage;