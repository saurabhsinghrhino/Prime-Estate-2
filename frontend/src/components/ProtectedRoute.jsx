import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 text-gold animate-spin mb-4" />
        <span className="font-serif text-sm tracking-[0.2em] text-gray-400">LOADING PRIME ESTATE...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page and save the state location to redirect back
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if role is allowed
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to home if they are not allowed
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
