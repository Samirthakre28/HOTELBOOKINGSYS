import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function AdminRoute({ children }) {
  const { authenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#14120F] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-10 h-10 text-gold-400 animate-spin mb-4" />
        <p className="font-serif text-gold-200 text-sm tracking-widest uppercase">
          Verifying Owner Authorization...
        </p>
      </div>
    );
  }

  // Not logged in -> redirect to dedicated owner login page
  if (!authenticated) {
    return <Navigate to="/owner/login" state={{ from: location }} replace />;
  }

  // Logged in as normal customer -> redirect to user dashboard
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // Logged in as administrator/owner -> render protected management dashboard
  return children ? children : <Outlet />;
}
