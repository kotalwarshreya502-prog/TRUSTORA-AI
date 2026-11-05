import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/client';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const qToken = searchParams.get('token');
    if (qToken) {
      setToken(qToken);
    }
  }, [searchParams]);

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!token) {
      setError('Password reset token is missing or invalid.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Token expired or reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-[#F8F8FA]">
      <div className="max-w-md w-full space-y-6 p-8 sm:p-10 rounded-2xl bg-white border border-[#E3E3E7] shadow-card">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#7764B8]" />
          </div>
          <h2 className="text-2xl font-bold text-[#171717] tracking-tight">Set New Password</h2>
          <p className="text-xs text-[#666666]">Secure your enterprise governance credentials</p>
        </div>

        {success ? (
          <div className="text-center py-6 space-y-4 text-xs">
            <div className="w-12 h-12 rounded-full bg-[#E1F0E2] text-[#378748] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#171717]">Password Updated Successfully!</h3>
            <p className="text-[#666666]">
              Your password has been securely reset. You can now log into your workspace with your new credentials.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle"
            >
              <span>Sign In Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-[#FDF0EE] border border-[#F8CBC8] text-[#D9534F] text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-[#171717] font-semibold mb-1">Verification Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] font-mono text-[11px] focus:outline-none focus:border-[#7764B8]"
              />
            </div>

            <div>
              <label className="block text-[#171717] font-semibold mb-1">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] focus:outline-none focus:border-[#7764B8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#171717] font-semibold mb-1">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] focus:outline-none focus:border-[#7764B8]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>{loading ? 'Updating Password...' : 'Save New Password'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-[#666666] hover:text-[#171717]">
            ← Return to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}

