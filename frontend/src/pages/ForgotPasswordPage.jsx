import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, ArrowRight, CheckCircle2, Lock, ArrowLeft } from 'lucide-react';
import api from '../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      if (res.data.demoResetToken) {
        setResetToken(res.data.demoResetToken);
      }
    } catch (err) {
      alert(err.message || 'Failed to dispatch reset request.');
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
          <h2 className="text-2xl font-bold text-[#171717] tracking-tight">Forgot Password</h2>
          <p className="text-xs text-[#666666]">Enter your registered email to receive verification reset link</p>
        </div>

        {submitted ? (
          <div className="text-center py-4 space-y-4 text-xs">
            <div className="w-12 h-12 rounded-full bg-[#E1F0E2] text-[#378748] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#171717]">Reset Verification Dispatched</h3>
            <p className="text-[#666666]">
              A secure password reset link has been generated. For testing in sandbox environment, proceed directly using the generated token below:
            </p>
            <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-left font-mono text-[11px] text-[#7764B8] break-all">
              {resetToken || 'trustora_demo_security_token_valid_15m'}
            </div>
            <button
              onClick={() => navigate(`/reset-password?token=${encodeURIComponent(resetToken)}`)}
              className="w-full py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>Proceed to Set New Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleRequest} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#171717] font-semibold mb-1">Registered Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@technova.io"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8] focus:ring-1 focus:ring-[#7764B8]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>{loading ? 'Sending Request...' : 'Send Reset Link'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs font-semibold text-[#666666] hover:text-[#171717] inline-flex items-center space-x-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
