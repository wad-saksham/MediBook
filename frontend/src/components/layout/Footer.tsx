import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Stethoscope, 
  Heart, 
  Mail, 
  Phone, 
  MapPin, 
  Github, 
  Twitter, 
  Linkedin,
  Shield,
  Clock,
  Users,
  Award
} from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-glow">
                <Stethoscope className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-display font-bold gradient-text">MediBook</h3>
                <p className="text-sm text-dark-400">Healthcare Simplified</p>
              </div>
            </div>
            <p className="text-dark-300 text-sm leading-relaxed">
              Revolutionizing healthcare appointments with modern technology. 
              Connect with qualified doctors, book appointments seamlessly, and 
              manage your health journey with confidence.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="w-10 h-10 bg-dark-800 rounded-lg flex items-center justify-center hover:bg-primary-600 transition-colors duration-300"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-dark-800 rounded-lg flex items-center justify-center hover:bg-primary-600 transition-colors duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-dark-800 rounded-lg flex items-center justify-center hover:bg-primary-600 transition-colors duration-300"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-lg font-display font-semibold text-white">
              Quick Links
            </h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  to="/" 
                  className="text-dark-300 hover:text-primary-400 transition-colors duration-200 text-sm flex items-center space-x-2"
                >
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link 
                  to="/doctors" 
                  className="text-dark-300 hover:text-primary-400 transition-colors duration-200 text-sm flex items-center space-x-2"
                >
                  <span>Find Doctors</span>
                </Link>
              </li>
              <li>
                <Link 
                  to="/appointments" 
                  className="text-dark-300 hover:text-primary-400 transition-colors duration-200 text-sm flex items-center space-x-2"
                >
                  <span>Book Appointment</span>
                </Link>
              </li>
              <li>
                <a 
                  href="#about" 
                  className="text-dark-300 hover:text-primary-400 transition-colors duration-200 text-sm flex items-center space-x-2"
                >
                  <span>About Us</span>
                </a>
              </li>
              <li>
                <a 
                  href="#contact" 
                  className="text-dark-300 hover:text-primary-400 transition-colors duration-200 text-sm flex items-center space-x-2"
                >
                  <span>Contact</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div className="space-y-6">
            <h4 className="text-lg font-display font-semibold text-white">
              Features
            </h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3 text-sm text-dark-300">
                <Clock className="w-4 h-4 text-primary-400" />
                <span>Real-time Availability</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-dark-300">
                <Shield className="w-4 h-4 text-primary-400" />
                <span>Secure & Private</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-dark-300">
                <Users className="w-4 h-4 text-primary-400" />
                <span>Expert Doctors</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-dark-300">
                <Award className="w-4 h-4 text-primary-400" />
                <span>Quality Care</span>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <h4 className="text-lg font-display font-semibold text-white">
              Contact Us
            </h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Mail className="w-5 h-5 text-primary-400 mt-0.5" />
                <div>
                  <p className="text-sm text-dark-300">Email</p>
                  <a 
                    href="mailto:support@medibook.com" 
                    className="text-sm text-white hover:text-primary-400 transition-colors"
                  >
                    support@medibook.com
                  </a>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-primary-400 mt-0.5" />
                <div>
                  <p className="text-sm text-dark-300">Phone</p>
                  <a 
                    href="tel:+1-555-123-4567" 
                    className="text-sm text-white hover:text-primary-400 transition-colors"
                  >
                    +1 (555) 123-4567
                  </a>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-primary-400 mt-0.5" />
                <div>
                  <p className="text-sm text-dark-300">Address</p>
                  <p className="text-sm text-white">
                    123 Healthcare Ave<br />
                    Medical City, MC 12345
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 text-sm text-dark-400">
              <span>© {currentYear} MediBook. Made with</span>
              <Heart className="w-4 h-4 text-accent-red fill-current animate-pulse" />
              <span>for better healthcare.</span>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-end space-x-6 text-sm text-dark-400">
              <a 
                href="#privacy" 
                className="hover:text-primary-400 transition-colors duration-200"
              >
                Privacy Policy
              </a>
              <a 
                href="#terms" 
                className="hover:text-primary-400 transition-colors duration-200"
              >
                Terms of Service
              </a>
              <a 
                href="#cookies" 
                className="hover:text-primary-400 transition-colors duration-200"
              >
                Cookie Policy
              </a>
              <a 
                href="#help" 
                className="hover:text-primary-400 transition-colors duration-200"
              >
                Help Center
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary-600 via-accent-cyan to-accent-purple"></div>
    </footer>
  );
};

export default Footer;