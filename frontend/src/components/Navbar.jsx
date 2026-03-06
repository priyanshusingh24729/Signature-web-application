import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FileSignature, LogOut, Menu, X } from 'lucide-react';
import useAuthStore from '../contexts/authStore';

export const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-lg">DocuSign Clone</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/dashboard"
              className={`${
                isActive('/dashboard')
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/upload"
              className={`${
                isActive('/upload')
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upload
            </Link>
            <Link
              to="/signature"
              className={`${
                isActive('/signature')
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              My Signatures
            </Link>

            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <span className="text-sm text-gray-600">
                {user?.firstName} {user?.lastName}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              to="/dashboard"
              className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded"
            >
              Dashboard
            </Link>
            <Link
              to="/upload"
              className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded"
            >
              Upload
            </Link>
            <Link
              to="/signature"
              className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded"
            >
              My Signatures
            </Link>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
