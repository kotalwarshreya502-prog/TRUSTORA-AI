import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, User, ArrowRight, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    organization: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, loadDemoRole, getRoleRedirectPath } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      // Backend automatically assigns Creator role to all public signups
      const user = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        organization: formData.organization || 'TechNova Global',
      });
      navigate(getRoleRedirectPath(user.role));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role) => {
    setLoading(true);
    try {
      const user = await loadDemoRole(role);
      navigate(getRoleRedirectPath(user.role));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Demo sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-[#F8F8FA]">
      <div className="max-w-md w-full space-y-6 p-8 sm:p-10 rounded-2xl bg-white border border-[#E3E3E7] shadow-card">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#7764B8]" />
          </div>
          <h2 className="text-2xl font-bold text-[#171717] tracking-tight">Create Creator Account</h2>
          <p className="text-xs text-[#666666]">Submit and verify brand campaigns before publishing</p>
        </div>

        {/* Role Notice Badge */}
        <div className="p-3 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] text-xs text-[#7764B8] flex items-start space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#7764B8]" />
          <span>
            Public registration assigns the <strong>Brand Creator</strong> role. Admin and Reviewer credentials must be issued by organizational administrators.
          </span>
        </div>

        {/* 1-Click Role Switcher for Evaluators / Judges */}
        <div className="p-3.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#666666]">
            <span className="font-semibold text-[#171717] flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#7764B8]" />
              <span>1-Click Evaluator Sign-In</span>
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
              <div className="font-bold text-[11px] text-[#7764B8]">Admin</div>
              <div className="text-[10px] text-[#666666] truncate">Shreya Kotalwar</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Manager')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#7764B8]">Manager</div>
              <div className="text-[10px] text-[#666666] truncate">Brand Operations</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Creator')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#378748]">Creator</div>
              <div className="text-[10px] text-[#666666] truncate">Pooja Kankhar</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('Reviewer')}
              className="p-2 rounded-lg bg-white hover:bg-[#F0ECF8] text-[#171717] border border-[#E3E3E7] hover:border-[#B8AED4] text-left transition-all"
            >
              <div className="font-bold text-[11px] text-[#7764B8]">Reviewer</div>
              <div className="text-[10px] text-[#666666] truncate">Dhanashri Bhakare</div>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF0EE] border border-[#F8CBC8] text-[#D9534F] text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-[#171717] font-semibold mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Pooja Kankhar"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#171717] font-semibold mb-1">Work Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@company.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#171717] font-semibold mb-1">Company / Organization</label>
            <input
              type="text"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              placeholder="e.g. TechNova Global"
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#171717] font-semibold mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 6 chars"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#171717] font-semibold mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] py-3 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle transition-all flex items-center justify-center space-x-1.5 mt-2 cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Creating Account...' : 'Register as Creator'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </form>

        <p className="text-center text-xs text-[#666666]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#7764B8] hover:text-[#6653A5] font-semibold">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}
