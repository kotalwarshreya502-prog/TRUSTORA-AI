import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowRight, Menu, X, CheckCircle2, ScanLine } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, loadDemoRole, getRoleRedirectPath } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleLaunchDemo = async (role = 'Admin') => {
    try {
      setDemoLoading(true);
      const authenticatedUser = await loadDemoRole(role);
      navigate(getRoleRedirectPath(authenticatedUser?.role || role));
    } catch (err) {
      console.error(err);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-[#E3E3E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6 text-[#7764B8]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-[#171717] font-mono">
                  TRUSTORA<span className="text-[#7764B8]">.AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]">
                  Brand Verifier
                </span>
              </div>
              <p className="text-[11px] text-[#666666] hidden sm:block">
                Protecting Brand Identity. Ensuring Digital Trust.
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-7 text-xs font-semibold text-[#666666]">
            <Link to="/features" className="hover:text-[#171717] transition-colors">Features</Link>
            <Link to="/how-it-works" className="hover:text-[#171717] transition-colors">How It Works</Link>
            <Link to="/solutions" className="hover:text-[#171717] transition-colors">Solutions</Link>
            <Link to="/pricing" className="hover:text-[#171717] transition-colors">Pricing</Link>
            <Link to="/verify-receipt" className="hover:text-[#378748] transition-colors flex items-center space-x-1 text-[#378748]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verify Receipt</span>
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center space-x-3">
            {/* Quick Demo Workspace Loader */}
            <button
              onClick={() => handleLaunchDemo('Admin')}
              disabled={demoLoading}
              className="px-3.5 py-2 rounded-xl bg-[#F0ECF8] hover:bg-[#E2DCF3] border border-[#B8AED4] text-[#7764B8] text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-subtle"
              title="Loads realistic TechNova workspace with deliberate violations"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7764B8]" />
              <span>{demoLoading ? 'Seeding...' : 'Load TechNova Demo'}</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Link
                  to="/dashboard/scan/new"
                  className="px-3 py-2 rounded-xl bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] text-xs font-bold flex items-center space-x-1 transition-all"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>New Scan</span>
                </Link>
                <Link
                  to={getRoleRedirectPath(user?.role)}
                  className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle flex items-center space-x-1.5 transition-all"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle flex items-center space-x-1 transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E3E3E7] px-4 pt-3 pb-6 space-y-3">
          <Link to="/features" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#666666] font-medium">Features</Link>
          <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#666666] font-medium">How It Works</Link>
          <Link to="/solutions" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#666666] font-medium">Solutions</Link>
          <Link to="/pricing" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#666666] font-medium">Pricing</Link>
          <Link to="/verify-receipt" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#378748] font-bold">Verify Receipt</Link>
          <div className="pt-3 border-t border-[#E3E3E7] flex flex-col space-y-2">
            <button
              onClick={() => { handleLaunchDemo('Admin'); setMobileMenuOpen(false); }}
              className="w-full py-2.5 rounded-xl bg-[#F0ECF8] text-[#7764B8] text-xs font-bold flex justify-center items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-[#7764B8]" />
              <span>Load TechNova Demo</span>
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 rounded-xl bg-[#7764B8] text-white text-center text-xs font-semibold">
                Go to Dashboard
              </Link>
            ) : (
              <div className="flex space-x-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 py-2 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-center text-xs font-semibold">Sign In</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 py-2 rounded-xl bg-[#7764B8] text-white text-center text-xs font-semibold">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
