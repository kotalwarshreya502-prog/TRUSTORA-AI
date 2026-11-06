import React, { useState, useEffect } from 'react';
import { Users, Shield, UserCheck, Key, Check, Search, ShieldAlert, History, Activity, AlertCircle, X } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selectedUserLogs, setSelectedUserLogs] = useState(null);
  const [logsLoading, setLogsLoading] = useState(false);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await api.get('/team');
      if (res.data.success) {
        setMembers(res.data.users);
      }
    } catch (err) {
      console.warn('Team fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await api.patch(`/team/${userId}/role`, { role: newRole });
      if (res.data.success) {
        fetchTeam();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const res = await api.patch(`/team/${userId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchTeam();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleViewUserLogs = async (member) => {
    try {
      setLogsLoading(true);
      setSelectedUserLogs({ member, logs: [] });
      const res = await api.get(`/team/${member._id}/audit-logs`);
      if (res.data.success) {
        setSelectedUserLogs({ member, logs: res.data.auditLogs });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to fetch user activity logs');
    } finally {
      setLogsLoading(false);
    }
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const permissionsMatrix = [
    { permission: 'Upload & Create Campaigns', Creator: true, Reviewer: true, Manager: true, Admin: true },
    { permission: 'Run Deep AI Brand Verification', Creator: true, Reviewer: true, Manager: true, Admin: true },
    { permission: 'Accept / Edit Intent-Lock Corrections', Creator: true, Reviewer: true, Manager: true, Admin: true },
    { permission: 'Recommend Campaigns / Request Changes', Creator: false, Reviewer: true, Manager: true, Admin: true },
    { permission: 'Authorize Final Approval & Seal Trust Receipt', Creator: false, Reviewer: false, Manager: true, Admin: true },
    { permission: 'Manage Brand Knowledge Base & Guidelines', Creator: false, Reviewer: false, Manager: true, Admin: true },
    { permission: 'User Administration & Full System Audit', Creator: false, Reviewer: false, Manager: false, Admin: true },
  ];

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Team & Access Governance" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-8">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-2">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-[#7764B8]" />
            <h2 className="text-xl font-bold text-[#171717]">Role-Based Access Control (RBAC)</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] font-bold">
              4 Distinct Roles
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Only authorized human managers can certify campaigns. Creators submit content, Reviewers verify evidence and recommend actions, Managers approve and issue verifiable Trust Receipts, and Admins supervise users and guideline health.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E3E3E7] text-xs text-[#171717] focus:outline-none focus:border-[#7764B8]"
            />
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <span className="text-xs text-[#666666] font-semibold">Filter:</span>
            {['ALL', 'Admin', 'Manager', 'Reviewer', 'Creator'].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  roleFilter === r
                    ? 'bg-[#7764B8] text-white shadow-xs'
                    : 'bg-white border border-[#E3E3E7] text-[#666666] hover:text-[#171717]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Team Members List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#171717]">
              Workspace Members ({filteredMembers.length})
            </h3>
            <span className="text-xs text-[#666666]">
              {members.filter((m) => m.status === 'Active').length} Active
            </span>
          </div>

          {loading ? (
            <div className="text-center py-12 text-[#666666] text-xs">Loading team members...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredMembers.map((member) => (
                <div key={member._id} className="p-5 rounded-2xl bg-white border border-[#E3E3E7] space-y-4 shadow-card hover:border-[#B8AED4] transition-all">
                  <div className="flex items-center space-x-3">
                    <img
                      src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=7764B8&color=fff`}
                      alt={member.name}
                      className="w-12 h-12 rounded-full object-cover border border-[#E3E3E7]"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#171717] truncate">{member.name}</h4>
                      <p className="text-[11px] text-[#666666] truncate">{member.title || member.role}</p>
                      <p className="text-[10px] text-[#999999] truncate">{member.email}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E3E3E7] space-y-2 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#666666] mb-1">Assigned Role</label>
                      <select
                        value={member.role}
                        disabled={user?.role !== 'Admin'}
                        onChange={(e) => handleRoleChange(member._id, e.target.value)}
                        className="w-full p-2 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs focus:outline-none focus:border-[#7764B8] disabled:opacity-60"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Reviewer">Reviewer</option>
                        <option value="Creator">Creator</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        member.status === 'Active'
                          ? 'bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]'
                          : 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                      }`}>
                        {member.status || 'Active'}
                      </span>

                      {user?.role === 'Admin' && (
                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(member._id, member.status === 'Active' ? 'Deactivated' : 'Active')}
                            className="text-[10px] font-semibold text-[#666666] hover:text-[#171717] px-2 py-0.5 rounded bg-[#F8F8FA] border border-[#E3E3E7]"
                          >
                            {member.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewUserLogs(member)}
                            className="p-1 rounded bg-[#F0ECF8] text-[#7764B8] hover:bg-[#E2DCF3]"
                            title="View Activity Logs"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Permissions Matrix */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] space-y-4 shadow-card">
          <h3 className="text-base font-bold text-[#171717] flex items-center space-x-2">
            <Key className="w-4 h-4 text-[#7764B8]" />
            <span>Role Permissions Matrix</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                  <th className="py-2.5 px-4">Capability / Operation</th>
                  <th className="py-2.5 px-4 text-center">Creator</th>
                  <th className="py-2.5 px-4 text-center">Reviewer</th>
                  <th className="py-2.5 px-4 text-center">Manager</th>
                  <th className="py-2.5 px-4 text-center">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3E7] font-sans">
                {permissionsMatrix.map((row) => (
                  <tr key={row.permission} className="hover:bg-[#F8F8FA]/60">
                    <td className="py-3 px-4 text-[#171717] font-medium">{row.permission}</td>
                    {['Creator', 'Reviewer', 'Manager', 'Admin'].map((role) => (
                      <td key={role} className="py-3 px-4 text-center">
                        {row[role] ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-[#E1F0E2] text-[#378748] items-center justify-center font-bold">
                            ✓
                          </span>
                        ) : (
                          <span className="text-[#999999]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Activity Logs Modal for Admin */}
        {selectedUserLogs && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl border border-[#E3E3E7] shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
              <div className="p-5 border-b border-[#E3E3E7] flex items-center justify-between">
                <div>
                  <h4 className="text-base font-bold text-[#171717] flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-[#7764B8]" />
                    <span>Audit Trail: {selectedUserLogs.member.name}</span>
                  </h4>
                  <p className="text-xs text-[#666666]">{selectedUserLogs.member.email} • {selectedUserLogs.member.role}</p>
                </div>
                <button
                  onClick={() => setSelectedUserLogs(null)}
                  className="p-1 rounded-lg text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-3 flex-1">
                {logsLoading ? (
                  <div className="text-center py-8 text-xs text-[#666666]">Loading user logs...</div>
                ) : selectedUserLogs.logs.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#666666]">No audit logs recorded for this user yet.</div>
                ) : (
                  selectedUserLogs.logs.map((log) => (
                    <div key={log._id} className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#7764B8]">{log.action}</span>
                        <span className="text-[10px] text-[#999999] font-mono">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[#171717] text-xs">{log.details}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-[#666666] font-mono">
                        <span>Category: {log.category || 'General'}</span>
                        {log.proofHash && (
                          <span className="truncate max-w-xs">Hash: {log.proofHash.slice(0, 16)}...</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
