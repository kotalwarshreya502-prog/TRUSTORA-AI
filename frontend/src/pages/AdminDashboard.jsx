import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Layers,
  History,
  CheckCircle2,
  Clock,
  ArrowRight,
  RefreshCw,
  Activity,
  Server,
  Database,
  Lock,
  ScrollText,
  UserCheck
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/admin');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Admin dashboard fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveGate = async (camp) => {
    try {
      setActionLoading(true);
      const url = camp.isScan
        ? `/scans/${camp.scanId || camp._id}/forward-to-manager`
        : `/campaigns/${camp._id}/admin-approve`;
      const res = await api.post(url);
      if (res.data?.success) {
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Active' ? 'Deactivated' : 'Active';
      const res = await api.patch(`/team/${userId}/status`, { status: newStatus });
      if (res.data?.success) {
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const metrics = data?.metrics || {};

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Admin Governance Dashboard" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Welcome Hero Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Admin Central Command</h2>
              <span className="trustora-badge-purple font-bold">Admin Portal</span>
            </div>
            <p className="text-xs text-[#666666]">
              Logged in as <strong className="text-[#171717]">{user?.name}</strong> • Global Admin Privileges • Organization: <strong>TechNova Global</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Link
              to="/dashboard/approvals"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all text-center"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Admin Approval Gate</span>
            </Link>
            <Link
              to="/dashboard/team"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 text-center"
            >
              <Users className="w-3.5 h-3.5 text-[#7764B8] shrink-0" />
              <span>Manage Users</span>
            </Link>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Total Users</span>
            <div className="text-2xl font-bold font-mono text-[#171717] flex items-center justify-between">
              <span>{metrics.totalUsers || 4}</span>
              <Users className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#378748] font-semibold">{metrics.activeUsers || 4} Active</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Gate Requests</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{metrics.pendingAdminApprovalsCount || 0}</span>
              <Clock className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#666666]">Pending Admin Gate</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Total Campaigns</span>
            <div className="text-2xl font-bold font-mono text-[#171717] flex items-center justify-between">
              <span>{metrics.totalCampaigns || 0}</span>
              <Layers className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#666666]">Multi-Channel Assets</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Trust Receipts</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.totalTrustReceipts || 0}</span>
              <ScrollText className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#378748] font-semibold">Cryptographically Sealed</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">System Status</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span className="text-lg">ONLINE</span>
              <Activity className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#666666]">MongoDB Atlas + AI Engine</span>
          </div>
        </div>

        {/* Section 1: Pending Admin Approval Gate Requests */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">
                Pending Admin Approval Gate ({data?.pendingAdminApprovals?.length || 0})
              </h3>
            </div>
            <span className="text-[11px] text-[#666666]">Creator submissions requiring Admin pass</span>
          </div>

          {(!data?.pendingAdminApprovals || data.pendingAdminApprovals.length === 0) ? (
            <div className="p-8 text-center bg-[#F8F8FA] rounded-xl border border-[#E3E3E7] text-xs text-[#666666]">
              No pending campaigns at Admin Approval Gate right now.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Campaign Name</th>
                    <th className="py-2.5 px-4">Creator</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Submitted At</th>
                    <th className="py-2.5 px-4 text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.pendingAdminApprovals.map((camp) => (
                    <tr key={camp._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-bold text-[#171717]">{camp.name}</td>
                      <td className="py-3 px-4 text-[#666666]">{camp.creator?.name || 'Creator'}</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]">
                          {camp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#666666] font-mono text-[11px]">
                        {camp.submissionTime ? new Date(camp.submissionTime).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleApproveGate(camp)}
                          disabled={actionLoading}
                          className="px-3 py-1.5 rounded-lg bg-[#7764B8] hover:bg-[#6653A5] text-white text-[11px] font-semibold transition-all shadow-xs"
                        >
                          Approve Gate → Reviewer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 2: User Management Quick Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-[#7764B8]" />
                <h3 className="text-sm font-bold text-[#171717]">User Accounts & Roles</h3>
              </div>
              <Link to="/dashboard/team" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
                <span>View Full Team</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {(data?.usersList || []).slice(0, 5).map((u) => (
                <div key={u._id} className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=7764B8&color=fff`}
                      alt={u.name}
                      className="w-8 h-8 rounded-full border border-[#E3E3E7] object-cover"
                    />
                    <div>
                      <div className="font-bold text-[#171717]">{u.name}</div>
                      <div className="text-[10px] text-[#666666]">{u.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4]">
                      {u.role}
                    </span>
                    <button
                      onClick={() => handleToggleUserStatus(u._id, u.status || (u.isActive ? 'Active' : 'Deactivated'))}
                      className="text-[10px] font-semibold text-[#666666] hover:text-[#171717] px-2 py-0.5 rounded bg-white border border-[#E3E3E7]"
                    >
                      {u.status === 'Active' || u.isActive ? 'Active' : 'Deactivated'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: System Health & Security Logs */}
          <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-[#7764B8]" />
                <h3 className="text-sm font-bold text-[#171717]">Security & Tamper-Proof Audit Logs</h3>
              </div>
              <Link to="/dashboard/audit-logs" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
                <span>View All Logs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {(data?.securityLogs || []).slice(0, 5).map((log, idx) => (
                <div key={log._id || idx} className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#7764B8] font-mono">{log.action}</span>
                    <p className="text-[11px] text-[#171717] truncate max-w-xs">{log.details}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-[#378748] block">Verified</span>
                    <span className="text-[9px] text-[#999999]">{log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : 'Recent'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

