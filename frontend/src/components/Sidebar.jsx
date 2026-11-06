import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  UploadCloud,
  FileCheck2,
  Sparkles,
  Lock,
  BarChart3,
  ScrollText,
  History,
  Users,
  Settings,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ScanLine,
  UserCheck,
  ShieldAlert,
  Flame,
  Check,
  X
} from 'lucide-react';
import { useAuth, getRoleRedirectPath } from '../context/AuthContext';
import { useSidebar } from '../context/SidebarContext';

export default function Sidebar() {
  const { user, logout, loadDemoRole } = useAuth();
  const { isOpen, close } = useSidebar();
  const navigate = useNavigate();

  // 1. ADMIN EXCLUSIVE NAVIGATION
  const adminNavItems = [
    { name: 'Admin Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Admin Approval Gate', to: '/dashboard/approvals', icon: Lock, highlight: true },
    { name: 'User Management', to: '/dashboard/team', icon: Users },
    { name: 'Campaign Governance', to: '/dashboard/campaigns', icon: Layers },
    { name: 'Compliance Intelligence', to: '/dashboard/insights', icon: BarChart3 },
    { name: 'Trust Receipts Ledger', to: '/dashboard/trust-receipts', icon: ScrollText },
    { name: 'Security & Audit Logs', to: '/dashboard/audit-logs', icon: History },
    { name: 'System Settings', to: '/dashboard/settings', icon: Settings },
  ];

  // 2. MANAGER EXCLUSIVE NAVIGATION
  const managerNavItems = [
    { name: 'Manager Overview', to: '/manager/dashboard', icon: LayoutDashboard },
    { name: 'Final Approval Gate', to: '/dashboard/approvals', icon: Lock, highlight: true },
    { name: 'Brand Knowledge Base', to: '/dashboard/knowledge-base', icon: BookOpen },
    { name: 'Intent-Lock Studio', to: '/dashboard/intent-lock', icon: Sparkles },
    { name: 'Brand Compliance Insights', to: '/dashboard/insights', icon: BarChart3 },
    { name: 'Trust Receipts Seal', to: '/dashboard/trust-receipts', icon: ScrollText },
    { name: 'Manager Audit Ledger', to: '/dashboard/audit-logs', icon: History },
    { name: 'Governance Settings', to: '/dashboard/settings', icon: Settings },
  ];

  // 3. CREATOR EXCLUSIVE NAVIGATION
  const creatorNavItems = [
    { name: 'Creator Workspace', to: '/creator/dashboard', icon: LayoutDashboard },
    { name: '+ New Compliance Scan', to: '/dashboard/scan/new', icon: ScanLine, highlight: true },
    { name: 'My Campaigns', to: '/dashboard/campaigns', icon: Layers },
    { name: 'Website vs Poster Scans', to: '/dashboard/scans', icon: Layers },
    { name: 'Proof Cards Feedback', to: '/dashboard/proof-cards', icon: FileCheck2 },
    { name: 'Intent-Lock Studio', to: '/dashboard/intent-lock', icon: Sparkles },
    { name: 'My Trust Receipts', to: '/dashboard/trust-receipts', icon: ScrollText },
    { name: 'My Activity Log', to: '/dashboard/audit-logs', icon: History },
    { name: 'Account Settings', to: '/dashboard/settings', icon: Settings },
  ];

  // 4. REVIEWER EXCLUSIVE NAVIGATION
  const reviewerNavItems = [
    { name: 'Reviewer Workspace', to: '/reviewer/dashboard', icon: LayoutDashboard },
    { name: 'Assigned Scans Queue', to: '/dashboard/scans', icon: Layers, highlight: true },
    { name: 'Proof Cards Verification', to: '/dashboard/proof-cards', icon: FileCheck2 },
    { name: 'Intent-Lock Suggestions', to: '/dashboard/intent-lock', icon: Sparkles },
    { name: 'Approval Recommendations', to: '/dashboard/approvals', icon: Lock },
    { name: 'Knowledge Base Reference', to: '/dashboard/knowledge-base', icon: BookOpen },
    { name: 'Reviewer Audit Trail', to: '/dashboard/audit-logs', icon: History },
    { name: 'Reviewer Settings', to: '/dashboard/settings', icon: Settings },
  ];

  const getNavItemsForRole = () => {
    switch (user?.role) {
      case 'Admin':
        return adminNavItems;
      case 'Manager':
        return managerNavItems;
      case 'Reviewer':
        return reviewerNavItems;
      case 'Creator':
      default:
        return creatorNavItems;
    }
  };

  const navItems = getNavItemsForRole();

  const handleRoleSwitch = async (targetRole) => {
    try {
      const u = await loadDemoRole(targetRole);
      navigate(getRoleRedirectPath(targetRole));
    } catch (err) {
      console.error('Role switch failed:', err);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return <span className="trustora-badge-purple font-bold text-[10px]">Admin</span>;
      case 'Manager':
        return <span className="trustora-badge-purple font-bold text-[10px]">Manager</span>;
      case 'Creator':
        return <span className="trustora-badge-green font-bold text-[10px]">Creator</span>;
      case 'Reviewer':
        return <span className="trustora-badge-warning font-bold text-[10px]">Reviewer</span>;
      default:
        return <span className="trustora-badge-gray font-bold text-[10px]">{role || 'User'}</span>;
    }
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={close}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        className={`w-64 bg-white border-r border-[#E3E3E7] flex flex-col h-screen fixed left-0 top-0 z-50 select-none shadow-subtle transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-[#E3E3E7] flex items-center justify-between">
          <Link to="/" onClick={close} className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5 text-[#7764B8]" />
            </div>
            <div>
              <span className="text-base font-bold text-[#171717] font-mono tracking-tight">
                TRUSTORA<span className="text-[#7764B8]">.AI</span>
              </span>
              <p className="text-[10px] text-[#666666] leading-none">Brand Content Verifier</p>
            </div>
          </Link>
          <div className="flex items-center space-x-1">
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-bold">
              v3.2
            </span>
            <button
              onClick={close}
              className="md:hidden p-1 rounded-lg text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA]"
              title="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

      {/* Role Context Bar */}
      <div className="px-4 py-2.5 bg-[#F8F8FA] border-b border-[#E3E3E7] flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] uppercase font-bold text-[#666666]">Active Role:</span>
          {getRoleBadge(user?.role)}
        </div>
        <span className="text-[10px] font-mono text-[#999999]">Portal Active</span>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666]">
          {user?.role || 'Creator'} Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={close}
              className={({ isActive }) =>
                `flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] shadow-xs'
                    : item.highlight
                    ? 'bg-[#E1F0E2]/60 text-[#378748] hover:bg-[#E1F0E2] border border-[#C5E4C7]'
                    : 'text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA]'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Hackathon Demo 1-Click Role Switcher */}
      <div className="p-3 mx-3 mb-2 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-[11px]">
        <div className="flex items-center justify-between text-[#666666] mb-1.5">
          <span className="font-bold text-[#171717] flex items-center space-x-1">
            <RefreshCw className="w-3 h-3 text-[#7764B8]" />
            <span>Hackathon Demo Switcher</span>
          </span>
          <span className="text-[9px] bg-[#E1F0E2] text-[#378748] px-1.5 py-0.2 rounded font-bold">LIVE</span>
        </div>
        <p className="text-[10px] text-[#666666] mb-2 leading-tight">
          Switch account instantly to demonstrate all 4 distinct role dashboards to judges:
        </p>
        <div className="grid grid-cols-2 gap-1 text-[10px]">
          {['Admin', 'Manager', 'Reviewer', 'Creator'].map((r) => (
            <button
              key={r}
              onClick={() => handleRoleSwitch(r)}
              className={`px-1.5 py-1 rounded-lg text-center font-semibold transition-all ${
                user?.role === r
                  ? 'bg-[#7764B8] text-white shadow-xs'
                  : 'bg-white text-[#666666] border border-[#E3E3E7] hover:text-[#171717] hover:bg-[#F8F8FA]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* User Profile & Logout */}
      <div className="p-3 border-t border-[#E3E3E7] bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5 min-w-0">
            <img
              src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=7764B8&color=fff`}
              alt={user?.name}
              className="w-8 h-8 rounded-full border border-[#E3E3E7] object-cover flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#171717] truncate">{user?.name || 'Authorized User'}</p>
              <div className="flex items-center space-x-1 mt-0.5">
                <span className="text-[10px] text-[#666666] truncate">{user?.title || user?.role}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="p-1.5 text-[#666666] hover:text-[#D9534F] hover:bg-[#FDF0EE] rounded-lg transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      </aside>
    </>
  );
}
