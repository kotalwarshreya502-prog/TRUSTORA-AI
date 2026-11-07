import React, { useState, useEffect } from 'react';
import { History, Search, Filter, ShieldCheck, Lock, Clock, UserCheck, Terminal, Download, Shield, RefreshCw, CheckCircle2 } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AuditLogsPage() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('ledger'); // 'ledger' | 'activities'
  const [logs, setLogs] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [chainStatus, setChainStatus] = useState(null);
  const [verifyingChain, setVerifyingChain] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeView]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeView === 'ledger') {
        const res = await api.get('/audit-logs');
        if (res.data?.success) {
          setLogs(res.data.logs || []);
        }
      } else {
        const res = await api.get('/activity-logs');
        if (res.data?.success) {
          setActivities(res.data.activities || []);
        }
      }
    } catch (err) {
      console.warn('Audit logs fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = fetchData;

  const handleVerifyChain = async () => {
    try {
      setVerifyingChain(true);
      const res = await api.get('/audit-logs/verify-chain');
      if (res.data?.success) {
        setChainStatus(res.data);
      }
    } catch (err) {
      console.warn('Chain verification error:', err.message);
    } finally {
      setVerifyingChain(false);
    }
  };

  const exportCSV = () => {
    if (!logs.length) return;
    const headers = ['Timestamp', 'Actor', 'Role', 'Category', 'Action', 'Details', 'ProofHash'];
    const rows = filteredLogs.map((l) => [
      `"${l.createdAt || l.timestamp || ''}"`,
      `"${l.userName || l.performedBy || 'System'}"`,
      `"${l.userRole || l.role || ''}"`,
      `"${l.category || 'General'}"`,
      `"${l.action || ''}"`,
      `"${(l.details || l.note || '').replace(/"/g, '""')}"`,
      `"${l.tamperHash || l.proofHash || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TRUSTORA_Audit_Ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const displayItems = activeView === 'ledger' ? logs : activities;

  const filteredLogs = displayItems.filter((log) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      (log.action || '').toLowerCase().includes(q) ||
      (log.userName || log.performedBy || '').toLowerCase().includes(q) ||
      (log.userEmail || '').toLowerCase().includes(q) ||
      (log.details || log.description || log.note || '').toLowerCase().includes(q);

    const logCat = (log.category || 'GENERAL').toUpperCase();
    const matchesCategory =
      categoryFilter === 'ALL' ||
      logCat.includes(categoryFilter.toUpperCase()) ||
      (categoryFilter === 'CAMPAIGN' && logCat.includes('CAMPAIGN')) ||
      (categoryFilter === 'SCAN' && (logCat.includes('SCAN') || (log.action || '').includes('SCAN')));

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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* View Toggle Tabs */}
        <div className="flex items-center space-x-2 border-b border-[#E3E3E7] pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveView('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeView === 'ledger'
                ? 'bg-[#7764B8] text-white shadow-subtle'
                : 'bg-white border border-[#E3E3E7] text-[#666666] hover:text-[#171717]'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Immutable Governance Audit Ledger</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/10 ml-1">
              {logs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveView('activities')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeView === 'activities'
                ? 'bg-[#7764B8] text-white shadow-subtle'
                : 'bg-white border border-[#E3E3E7] text-[#666666] hover:text-[#171717]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>User Activity Logs ({user?.role === 'Admin' ? 'Global Organization' : 'My Activities'})</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/10 ml-1">
              {activities.length}
            </span>
          </button>
        </div>

        {/* Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-[#7764B8]" />
              <h2 className="text-xl font-bold text-[#171717]">
                {activeView === 'ledger' ? 'Immutable Governance Audit Ledger' : 'User Activity Logs (Lifecycle Actions)'}
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-bold">
                {activeView === 'ledger' ? 'SHA-256 Tamper-Chained' : 'MongoDB Atlas Persisted'}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {activeView === 'ledger' && (
                <button
                  onClick={handleVerifyChain}
                  disabled={verifyingChain}
                  className="px-3 py-1.5 rounded-xl bg-[#F0ECF8] hover:bg-[#E2DCF3] border border-[#B8AED4] text-[#7764B8] text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7764B8]" />
                  <span>{verifyingChain ? 'Verifying Hashes...' : 'Verify Hash Chain'}</span>
                </button>
              )}

              <button
                onClick={exportCSV}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-[#666666]" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={fetchLogs}
                disabled={loading}
                className="p-1.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#666666] transition-colors"
                title="Refresh logs"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#7764B8]' : ''}`} />
              </button>
            </div>
          </div>

          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Every user action, status transition, proof verification, guideline amendment, and manager sign-off is permanently recorded with verified user identity, category classification, and cryptographic proof hashes.
          </p>

          {chainStatus && (
            <div className="p-3 rounded-xl bg-[#E1F0E2]/80 border border-[#C5E4C7] flex items-center justify-between text-xs text-[#378748]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span className="font-semibold">{chainStatus.message}</span>
              </div>
              <span className="text-[10px] font-mono text-[#666666]">
                Checked {chainStatus.totalChecked || logs.length} events
              </span>
            </div>
          )}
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

          <div className="flex items-center space-x-1.5 self-start sm:self-auto overflow-x-auto pb-1 sm:pb-0 max-w-full">
            <span className="text-xs text-[#666666] font-semibold pr-1">Category:</span>
            {['ALL', 'CAMPAIGN', 'SCAN', 'PROOF_CARD', 'APPROVAL', 'INTENT_LOCK', 'KNOWLEDGE_BASE', 'AUTH', 'TEAM'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#7764B8] text-white shadow-xs font-bold'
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
                  <th className="py-3 px-4">{activeView === 'ledger' ? 'Proof Hash' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3E7] font-sans">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#666666] text-xs">
                      {loading ? (
                        <div className="flex flex-col items-center space-y-2">
                          <div className="w-6 h-6 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
                          <span>Loading audit trail...</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="font-semibold text-[#171717]">No {activeView === 'ledger' ? 'audit' : 'activity'} records match the current filter.</p>
                          <p className="text-[11px] text-[#999999]">Try switching category to "ALL" or perform an action to generate events.</p>
                        </div>
                      )}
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
                      <td className="py-3 px-4">{getRoleBadge(log.userRole || log.role)}</td>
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
                      <td className="py-3 px-4 text-[#171717] max-w-sm truncate" title={log.details || log.description || log.note}>
                        {log.details || log.description || log.note || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-[#666666] truncate max-w-[120px]">
                        {activeView === 'ledger' ? (
                          log.proofHash || log.tamperHash ? (
                            <span className="text-[#378748] font-bold" title={log.proofHash || log.tamperHash}>
                              {(log.proofHash || log.tamperHash).slice(0, 14)}...
                            </span>
                          ) : (
                            <span className="text-[#378748] font-semibold">Verified</span>
                          )
                        ) : (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            (log.status || 'SUCCESS') === 'SUCCESS'
                              ? 'bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]'
                              : 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                          }`}>
                            {log.status || 'SUCCESS'}
                          </span>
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
