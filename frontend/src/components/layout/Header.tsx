import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Calendar, 
  User, 
  LogOut, 
  Settings, 
  Home, 
  Menu, 
  X, 
  Stethoscope,
  Shield,
  Clock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const Header: React.FC = () => {
  const { auth, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-dark-100 shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group" onClick={closeMobileMenu}>
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-glow transition-all duration-300">
                  <Stethoscope className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent-green rounded-full border-2 border-white"></div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-display font-bold gradient-text">
                  MediBook
                </h1>
                <p className="text-xs text-dark-500 font-medium">
                  Healthcare Simplified
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <Home className="w-4 h-4 mr-2" />
              Home
            </Link>

            <Link
              to="/doctors"
              className={`nav-link ${isActive('/doctors') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <Stethoscope className="w-4 h-4 mr-2" />
              Doctors
            </Link>

            {auth.isAuthenticated && (
              <Link
                to="/appointments"
                className={`nav-link ${isActive('/appointments') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <Clock className="w-4 h-4 mr-2" />
                Appointments
              </Link>
            )}

            {auth.isAuthenticated && auth.user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <Shield className="w-4 h-4 mr-2" />
                Admin
              </Link>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {auth.isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* User Info */}
                <div className="hidden sm:flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-dark-700">
                      {auth.user?.username}
                    </p>
                    <p className="text-xs text-dark-500 capitalize">
                      {auth.user?.role}
                    </p>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="btn btn-ghost text-dark-600 hover:text-accent-red"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="btn btn-ghost"
                  onClick={closeMobileMenu}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={closeMobileMenu}
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-2 rounded-lg hover:bg-dark-100 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-dark-600" />
              ) : (
                <Menu className="w-6 h-6 text-dark-600" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-dark-100 shadow-lg">
          <div className="px-4 py-3 space-y-1">
            <Link
              to="/"
              className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive('/') 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-dark-700 hover:text-primary-600 hover:bg-dark-50'
              }`}
              onClick={closeMobileMenu}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </Link>

            <Link
              to="/doctors"
              className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive('/doctors') 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-dark-700 hover:text-primary-600 hover:bg-dark-50'
              }`}
              onClick={closeMobileMenu}
            >
              <Stethoscope className="w-5 h-5" />
              <span>Find Doctors</span>
            </Link>

            {auth.isAuthenticated && (
              <Link
                to="/appointments"
                className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive('/appointments') 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-dark-700 hover:text-primary-600 hover:bg-dark-50'
                }`}
                onClick={closeMobileMenu}
              >
                <Clock className="w-5 h-5" />
                <span>My Appointments</span>
              </Link>
            )}

            {auth.isAuthenticated && auth.user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive('/admin') 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-dark-700 hover:text-primary-600 hover:bg-dark-50'
                }`}
                onClick={closeMobileMenu}
              >
                <Shield className="w-5 h-5" />
                <span>Admin Dashboard</span>
              </Link>
            )}

            {/* Mobile User Info */}
            {auth.isAuthenticated && (
              <div className="pt-4 mt-4 border-t border-dark-100">
                <div className="flex items-center space-x-3 px-3 py-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-dark-700">
                      {auth.user?.username}
                    </p>
                    <p className="text-xs text-dark-500 capitalize">
                      {auth.user?.role}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;