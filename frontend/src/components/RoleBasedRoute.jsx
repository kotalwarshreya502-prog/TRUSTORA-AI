import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth, getRoleRedirectPath, getRoleLoginPath } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, LogIn, ExternalLink } from 'lucide-react';

export default function RoleBasedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] flex items-center justify-center text-[#7764B8] font-medium text-sm">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
          <span>Verifying TRUSTORA Role Authorization...</span>
        </div>
      </div>
    );
  }

  const primaryRole = allowedRoles && allowedRoles.length > 0 ? allowedRoles[0] : null;
  const loginDestination = primaryRole ? getRoleLoginPath(primaryRole) : '/login';

  if (!isAuthenticated) {
    return <Navigate to={loginDestination} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6 bg-[#F8F8FA]">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-[#E3E3E7] shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8] flex items-center justify-center mx-auto shadow-sm">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-[#171717]">Access Denied: Role Mismatch</h3>
          <p className="text-xs text-[#666666] leading-relaxed">
            You are currently signed in with the <strong className="text-[#7764B8]">({user?.role})</strong> role. You do not have authorization to access the <strong className="text-[#171717]">{allowedRoles.join(' / ')} Portal</strong>.
          </p>
          <div className="p-3 rounded-xl bg-[#F8F8FA] text-xs text-[#666666] border border-[#E3E3E7]">
            Portal Requirement: <span className="font-mono font-bold text-[#171717]">{allowedRoles.join(', ')}</span>
          </div>
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-2">
            <Link
              to={getRoleRedirectPath(user?.role)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to My ({user?.role}) Dashboard</span>
            </Link>
            <button
              onClick={() => { logout(); window.location.href = loginDestination; }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-xs font-semibold transition-all flex items-center justify-center space-x-1.5"
            >
              <LogIn className="w-3.5 h-3.5 text-[#7764B8]" />
              <span>Log in as {primaryRole || 'Authorized Role'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

