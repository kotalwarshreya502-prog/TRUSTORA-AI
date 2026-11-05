import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading, getRoleRedirectPath } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] flex items-center justify-center text-[#7764B8] font-medium text-sm">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
          <span>Verifying TRUSTORA Security Credentials...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-[#E3E3E7] shadow-card text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FFF7E8] text-[#E6A23C] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#171717]">Access Restricted</h3>
          <p className="text-sm text-[#666666]">
            Your current role <span className="font-semibold text-[#7764B8]">({user?.role})</span> does not have authorization to access this administrative module.
          </p>
          <div className="p-3 rounded-xl bg-[#F8F8FA] text-xs text-[#666666] border border-[#E3E3E7]">
            Required Roles: {allowedRoles.join(', ')}
          </div>
          <div className="pt-2">
            <Link
              to={getRoleRedirectPath(user?.role)}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Your Workspace</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

