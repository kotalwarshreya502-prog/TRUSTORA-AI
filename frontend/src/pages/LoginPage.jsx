import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth, getRoleRedirectPath, getRoleLoginPath } from '../context/AuthContext';

export default function LoginPage({ portalRole = null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, googleLogin, loadDemoRole } = useAuth();
  const navigate = useNavigate();

  // If a specific portal is rendered, prefill corresponding demo email
  const defaultEmails = {
    Admin: 'admin@technova.io',
    Manager: 'manager@technova.io',
    Creator: 'creator@technova.io',
    Reviewer: 'reviewer@technova.io',
  };

  const activeEmail = email || (portalRole ? defaultEmails[portalRole] : '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(activeEmail, password, portalRole);
      navigate(getRoleRedirectPath(user.role));
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const googleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setError('');
      setLoading(true);
      try {
        const user = await googleLogin({ credential: tokenResponse.access_token });
        navigate(getRoleRedirectPath(user.role));
      } catch (err) {
        setError('Google Sign-In failed: ' + err.message);
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google Sign-In was cancelled or failed. Please try again.');
      setLoading(false);
    },
  });

  const handleQuickDemo = async (role) => {
    setError('');
    setLoading(true);
    try {
      const user = await loadDemoRole(role);
      navigate(getRoleRedirectPath(user.role));
    } catch (err) {
      setError('Failed to seed demo workspace: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPortalTitle = () => {
    if (portalRole) {
      return `${portalRole} Sign In Portal`;
    }
    return 'Enterprise Sign In';
  };

  const getPortalDescription = () => {
    switch (portalRole) {
      case 'Admin':
        return 'Admin authorization required. Oversees users, guidelines, and approval gate.';
      case 'Manager':
        return 'Manager authorization required. Sole signatory for pre-publish receipts.';
      case 'Reviewer':
        return 'Reviewer authorization required. Inspects proof cards and recommends actions.';
      case 'Creator':
        return 'Creator workspace. Propose campaigns, upload posters, and run AI scans.';
      default:
        return 'Select your designated role portal to access your governance workspace.';
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-[#F8F8FA]">
      <div className="max-w-md w-full space-y-6 p-8 sm:p-10 rounded-2xl bg-white border border-[#E3E3E7] shadow-card">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#7764B8]" />
          </div>
          <div className="flex items-center justify-center space-x-2">
            <h2 className="text-2xl font-bold text-[#171717] tracking-tight">{getPortalTitle()}</h2>
          </div>
          {portalRole && (
            <span className="inline-block text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4]">
              {portalRole} Access Only
            </span>
          )}
          <p className="text-xs text-[#666666] leading-relaxed">{getPortalDescription()}</p>
        </div>

        {/* 4 Role Portal Links Selector */}
        <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs space-y-2">
          <div className="text-[10px] uppercase font-bold tracking-wider text-[#666666] flex items-center justify-between">
            <span>Role Login Portals:</span>
            <span className="font-mono text-[#7764B8]">4 Dedicated Portals</span>
          </div>
          <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold text-center">
            {[
              { role: 'Admin', to: '/admin/login' },
              { role: 'Manager', to: '/manager/login' },
              { role: 'Reviewer', to: '/reviewer/login' },
              { role: 'Creator', to: '/creator/login' },
            ].map((p) => (
              <Link
                key={p.role}
                to={p.to}
                className={`py-1.5 px-1 rounded-lg transition-all ${
                  portalRole === p.role
                    ? 'bg-[#7764B8] text-white shadow-xs font-bold'
                    : 'bg-white text-[#666666] border border-[#E3E3E7] hover:text-[#171717]'
                }`}
              >
                {p.role}
              </Link>
            ))}
          </div>
        </div>

        {/* 1-Click Role Switcher for Hackathon Evaluators / Judges */}
        <div className="p-3.5 rounded-xl bg-[#F0ECF8]/40 border border-[#B8AED4] space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#666666]">
            <span className="font-semibold text-[#171717] flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#7764B8]" />
              <span>Hackathon Evaluator 1-Click Access</span>
            </span>
            <span className="text-[10px] bg-[#E1F0E2] text-[#378748] px-2 py-0.5 rounded-full font-bold">
              VERIFIED
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuickDemo('Admin')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#7764B8]">Admin Portal</div>
              <div className="text-[10px] text-[#666666] truncate">admin@technova.io</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Manager')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#7764B8]">Manager Portal</div>
              <div className="text-[10px] text-[#666666] truncate">manager@technova.io</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Reviewer')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#E6A23C]">Reviewer Portal</div>
              <div className="text-[10px] text-[#666666] truncate">reviewer@technova.io</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Creator')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#378748]">Creator Portal</div>
              <div className="text-[10px] text-[#666666] truncate">creator@technova.io</div>
            </button>
          </div>
        </div>

        {/* Continue with Google OAuth Button */}
        <div>
          <button
            type="button"
            onClick={() => googleSignIn()}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-xs font-semibold flex items-center justify-center space-x-2 shadow-subtle hover:border-[#B8AED4] transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#E3E3E7] w-full"></div>
          <span className="bg-white px-3 text-[11px] text-[#666666] uppercase font-medium">Or email</span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF0EE] border border-[#F8CBC8] text-[#D9534F] text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#171717] font-semibold mb-1">Work Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={activeEmail}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@technova.io"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[#171717] font-semibold">Password</label>
              <Link to="/forgot-password" className="text-[#7764B8] hover:text-[#6653A5] font-medium text-[11px]">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password123"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle transition-all flex items-center justify-center space-x-1.5"
          >
            <span>{loading ? 'Authenticating...' : `Sign In to ${portalRole || 'Enterprise'} Workspace`}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="text-center text-xs text-[#666666]">
          Don't have an enterprise account?{' '}
          <Link to="/register" className="text-[#7764B8] hover:text-[#6653A5] font-semibold">
            Sign up as Creator
          </Link>
        </p>

      </div>
    </div>
  );
}
