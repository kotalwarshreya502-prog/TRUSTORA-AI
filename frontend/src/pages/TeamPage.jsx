import React, { useState, useEffect } from 'react';
import { Users, Shield, UserCheck, Key, Check, Edit2 } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const permissionsMatrix = [
    { permission: 'Upload & Create Campaigns', Creator: true, Reviewer: true, Approver: true, Admin: true },
    { permission: 'Run Deep AI Brand Review', Creator: true, Reviewer: true, Approver: true, Admin: true },
    { permission: 'Accept / Edit Intent-Lock Fixes', Creator: true, Reviewer: true, Approver: true, Admin: true },
    { permission: 'Recommend Campaigns for Approval', Creator: false, Reviewer: true, Approver: true, Admin: true },
    { permission: 'Authorize Final Approval & Issue Receipt', Creator: false, Reviewer: false, Approver: true, Admin: true },
    { permission: 'Edit Approved Knowledge Base / Passports', Creator: false, Reviewer: false, Approver: true, Admin: true },
    { permission: 'Trigger Fact Change Ripple Recalculation', Creator: false, Reviewer: false, Approver: true, Admin: true },
  ];

  return (
    <div className="flex-1 pb-16">
      <Header title="Team & Role Governance" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-8">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-2 shadow-card">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-bold text-white">Role-Based Access Control (RBAC)</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              4 Distinct Roles
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Only authorized human approvers can seal final campaigns. Creators propose copy, Reviewers evaluate proof cards, Approvers certify legal truth, and Admins configure guidelines.
          </p>
        </div>

        {/* Team Members List */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Workspace Members ({members.length})</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {members.map(member => (
              <div key={member._id} className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
                <div className="flex items-center space-x-3">
                  <img
                    src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=6366F1&color=fff`}
                    alt={member.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{member.name}</h4>
                    <p className="text-[11px] text-slate-400">{member.title}</p>
                    <p className="text-[10px] text-slate-500">{member.email}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 text-xs">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Assigned Role</label>
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member._id, e.target.value)}
                    className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-teal-300 font-semibold text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value="Admin">Admin / Brand Manager</option>
                    <option value="Creator">Creator</option>
                    <option value="Reviewer">Reviewer</option>
                    <option value="Approver">Approver</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Permissions Matrix */}
        <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Key className="w-4 h-4 text-brand-400" />
            <span>Role Permissions Matrix</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-900/40">
                  <th className="py-2.5 px-4">Capability / Operation</th>
                  <th className="py-2.5 px-4 text-center">Creator</th>
                  <th className="py-2.5 px-4 text-center">Reviewer</th>
                  <th className="py-2.5 px-4 text-center">Approver</th>
                  <th className="py-2.5 px-4 text-center">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {permissionsMatrix.map(row => (
                  <tr key={row.permission} className="hover:bg-slate-800/20">
                    <td className="py-3 px-4 text-slate-200 font-medium">{row.permission}</td>
                    {['Creator', 'Reviewer', 'Approver', 'Admin'].map(role => (
                      <td key={role} className="py-3 px-4 text-center">
                        {row[role] ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 items-center justify-center">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}

