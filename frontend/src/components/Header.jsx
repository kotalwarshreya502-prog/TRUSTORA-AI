import React, { useState, useEffect } from 'react';
import { Bell, Search, Sparkles, CheckCircle2, ShieldCheck, ExternalLink, AlertTriangle, ScanLine, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSidebar } from '../context/SidebarContext';
import api from '../api/client';
import { Link } from 'react-router-dom';

export default function Header({ title = 'Brand Governance Dashboard' }) {
  const { user, loadDemoRole } = useAuth();
  const { toggle } = useSidebar();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Notification load:', err.message);
    }
  };

  const handleResetDemo = async () => {
    try {
      setIsResetting(true);
      await loadDemoRole(user?.role || 'Admin');
      setResetSuccess(true);
      fetchNotifications();
      setTimeout(() => setResetSuccess(false), 3000);
      window.location.reload();
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="h-16 bg-white/95 backdrop-blur-md border-b border-[#E3E3E7] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      
      {/* Title & Organization */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <button
          onClick={toggle}
          className="md:hidden p-2 -ml-2 text-[#666666] hover:text-[#171717] rounded-xl hover:bg-[#F8F8FA] transition-colors"
          title="Open Menu"
        >
          <Menu className="w-5 h-5 text-[#7764B8]" />
        </button>
        <h1 className="text-sm sm:text-base font-bold text-[#171717] tracking-tight truncate max-w-[200px] sm:max-w-none">{title}</h1>
        <span className="hidden md:inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7764B8]"></span>
          <span>TechNova Global Workspace</span>
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        
        {/* Quick New Scan Shortcut */}
        <Link
          to="/dashboard/scan/new"
          className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] text-xs font-bold transition-all shadow-xs"
        >
          <ScanLine className="w-3.5 h-3.5" />
          <span>New Compliance Scan</span>
        </Link>

        {/* Reset Demo Button */}
        <button
          onClick={handleResetDemo}
          disabled={isResetting}
          className="px-3 py-1.5 rounded-xl bg-[#F0ECF8] hover:bg-[#E2DCF3] border border-[#B8AED4] text-[#7764B8] text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
          title="Resets guidelines, multi-channel campaign, intentional collisions & proof cards"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#7764B8] animate-pulse" />
          <span>{isResetting ? 'Resetting...' : resetSuccess ? 'Reset Done!' : 'Reset Demo'}</span>
        </button>

        {/* Public Verifier Quick Link */}
        <Link
          to="/verify-receipt"
          target="_blank"
          className="hidden lg:flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8F8FA] text-[#666666] hover:text-[#171717] text-xs font-medium border border-[#E3E3E7] transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#378748]" />
          <span>Public Verifier</span>
          <ExternalLink className="w-3 h-3 text-[#666666]" />
        </Link>

        {/* Notifications Popover Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA] border border-[#E3E3E7] relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D9534F] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E3E3E7] p-3 text-xs z-50 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E3E7]">
                <span className="font-bold text-[#171717]">Governance Notifications</span>
                <span className="text-[10px] text-[#7764B8] font-semibold">{unreadCount} Unread</span>
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-[#666666] text-center py-4">No notifications yet.</p>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="p-2 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#171717]">{n.title}</span>
                        <span className="text-[9px] text-[#666666]">Just now</span>
                      </div>
                      <p className="text-[11px] text-[#666666]">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}
