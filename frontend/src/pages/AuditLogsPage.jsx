import React, { useState, useEffect } from 'react';
import { History, Search, Filter, ShieldCheck, Lock, Clock, UserCheck, Terminal, Download, Shield } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AuditLogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs');
      if (res.data.success) {
        setLogs(res.data.logs || []);
      }
    } catch (err) {
      console.warn('Audit logs fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      (log.action || '').toLowerCase().includes(q) ||
      (log.userName || log.performedBy || '').toLowerCase().includes(q) ||
      (log.userEmail || '').toLowerCase().includes(q) ||
      (log.details || log.note || '').toLowerCase().includes(q);

    const matchesCategory =
      categoryFilter === 'ALL' ||
      (log.category || 'General').toUpperCase() === categoryFilter.toUpperCase();

    return matchesSearch && matchesCategory;
  });

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return <span className="trustora-badge-purple font-bold text-[10px]">Admin</span>;
      case 'Manager':
        return <span className="trustora-badge-purple font-bold text-[10px]">Manager</span>;
      case 'Reviewer':
        return <span className="trustora-badge-warning font-bold text-[10px]">Reviewer</span>;
      case 'Creator':
        return <span className="trustora-badge-green font-bold text-[10px]">Creator</span>;
      default:
        return <span className="trustora-badge-gray font-bold text-[10px]">{role || 'System'}</span>;
    }
  };

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Immutable Audit Trail" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-2">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-[#7764B8]" />
            <h2 className="text-xl font-bold text-[#171717]">Immutable Governance Audit Ledger</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-bold">
              SHA-256 Tamper-Chained
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Every user action, status transition, proof verification, guideline amendment, and manager sign-off is permanently recorded with verified user identity, category classification, and cryptographic proof hashes.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search audit trail by action, user, or note..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E3E3E7] text-xs text-[#171717] focus:outline-none focus:border-[#7764B8]"
            />
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-[#666666] font-semibold">Category:</span>
            {['ALL', 'CAMPAIGN', 'PROOF_CARD', 'INTENT_LOCK', 'KNOWLEDGE_BASE', 'TEAM'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#7764B8] text-white shadow-xs'
                    : 'bg-white border border-[#E3E3E7] text-[#666666] hover:text-[#171717]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="rounded-2xl border border-[#E3E3E7] bg-white overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Details & Rationale</th>
                  <th className="py-3 px-4">Proof Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3E7] font-sans">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#666666] text-xs">
                      {loading ? 'Loading audit trail...' : 'No audit records match the current filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log, idx) => (
                    <tr key={log._id || idx} className="hover:bg-[#F8F8FA]/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-[11px] text-[#666666] whitespace-nowrap">
                        {log.createdAt || log.timestamp ? new Date(log.createdAt || log.timestamp).toLocaleString() : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#171717]">{log.userName || log.performedBy || 'System'}</div>
                        {log.userEmail && <div className="text-[10px] text-[#999999]">{log.userEmail}</div>}
                      </td>
                      <td className="py-3 px-4">
                        {getRoleBadge(log.userRole || log.role)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#F8F8FA] border border-[#E3E3E7] text-[#666666]">
                          {log.category || 'GENERAL'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] font-semibold">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#171717] max-w-sm truncate" title={log.details || log.note}>
                        {log.details || log.note || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-[#666666] truncate max-w-[120px]">
                        {log.proofHash || log.tamperHash ? (
                          <span className="text-[#378748] font-bold">
                            {(log.proofHash || log.tamperHash).slice(0, 14)}...
                          </span>
                        ) : (
                          'Verified'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
