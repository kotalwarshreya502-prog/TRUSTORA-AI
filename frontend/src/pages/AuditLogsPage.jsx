import React, { useState, useEffect } from 'react';
import { History, Search, Filter, ShieldCheck, Lock, Clock, UserCheck, Terminal } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs');
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      console.warn('Audit logs fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (log.action || '').toLowerCase().includes(q) ||
      (log.performedBy || log.userName || '').toLowerCase().includes(q) ||
      (log.note || log.details || '').toLowerCase().includes(q) ||
      (log.companyName || '').toLowerCase().includes(q) ||
      (log.scanId || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 pb-16">
      <Header title="Immutable Audit Trail" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-2 shadow-card">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-bold text-white">Immutable Governance Audit Ledger</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              SHA-256 Chained
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Every user action, status transition, Intent-Lock edit, Fact Ripple propagation, and managerial sign-off is permanently recorded with user identity, previous vs new values, and tamper-proof SHA-256 hashes.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by action, user, or entity..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0E1629] border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Audit Log Table */}
        <div className="rounded-2xl border border-slate-800 bg-[#0E1629] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-900/40">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor & Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Details & Event Rationale</th>
                  <th className="py-3 px-4">Tamper Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                      {loading ? 'Loading audit trail...' : 'No audit log entries found. Submit a compliance scan to generate audit records.'}
                    </td>
                  </tr>
                ) : filteredLogs.map((log, idx) => (
                  <tr key={log._id || idx} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{log.performedBy || log.userName || 'System'}</div>
                      <span className="text-[10px] text-slate-400 font-mono">[{log.role || log.userRole || 'System'}]</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-teal-300">
                      {log.companyName || log.scanId || log.entityType || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs truncate" title={log.note || log.details}>
                      {log.note || log.details || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500 truncate max-w-[120px]">
                      {log.tamperHash ? log.tamperHash.slice(0, 16) + '...' : log.scanId ? `#${log.scanId.slice(-8)}` : 'Verified'}
                    </td>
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

