import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Layers,
  Sparkles,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Send,
  RotateCcw
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ReviewerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedNote, setSelectedNote] = useState('');

  useEffect(() => {
    fetchReviewerData();
  }, []);

  const fetchReviewerData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/reviewer');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Reviewer dashboard fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForwardToManager = async (camp) => {
    try {
      setActionLoading(true);
      const url = camp.isScan
        ? `/scans/${camp.scanId || camp._id}/forward-to-manager`
        : `/campaigns/${camp._id}/forward-to-manager`;

      const res = await api.post(url, {
        comments: selectedNote || 'Compliance evaluation completed by Reviewer. Recommended for final Manager approval.'
      });
      if (res.data?.success) {
        alert('Campaign verified and forwarded to Manager for final sign-off!');
        fetchReviewerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestChanges = async (camp) => {
    const reason = prompt('Please enter the specific remediation notes for the Creator:');
    if (!reason) return;
    try {
      setActionLoading(true);
      const url = camp.isScan
        ? `/scans/${camp.scanId || camp._id}/request-changes`
        : `/campaigns/${camp._id}/request-changes`;

      const res = await api.post(url, {
        comments: reason
      });
      if (res.data?.success) {
        alert('Changes requested. Campaign returned to Creator for remediation.');
        fetchReviewerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const metrics = data?.metrics || {};

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Reviewer Workspace & Evidence Verification" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Welcome Hero Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Compliance Reviewer Workspace</h2>
              <span className="trustora-badge-warning font-bold">Reviewer Portal</span>
            </div>
            <p className="text-xs text-[#666666]">
              Logged in as <strong className="text-[#171717]">{user?.name}</strong> • Verify evidence, inspect AI proof cards, request copy changes, or forward to Manager for legal sign-off
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Link
              to="/dashboard/proof-cards"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all text-center"
            >
              <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
              <span>Inspect All Proof Cards</span>
            </Link>
            <Link
              to="/dashboard/knowledge-base"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 text-center"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#7764B8] shrink-0" />
              <span>KB Passports</span>
            </Link>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Assigned Queue</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{metrics.assignedCampaignsCount || 0}</span>
              <Clock className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#666666]">Awaiting Verification</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Critical Issues</span>
            <div className="text-2xl font-bold font-mono text-[#D9534F] flex items-center justify-between">
              <span>{metrics.criticalIssuesCount || 0}</span>
              <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
            </div>
            <span className="text-[10px] text-[#D9534F] font-semibold">Pre-Publish Blockers</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Forwarded to Manager</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.forwardedToManagerCount || 0}</span>
              <Send className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#378748]">Recommended Passed</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Changes Requested</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{metrics.changesRequestedCount || 0}</span>
              <RotateCcw className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#666666]">Sent Back to Creator</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Completed Reviews</span>
            <div className="text-2xl font-bold font-mono text-[#7764B8] flex items-center justify-between">
              <span>{metrics.completedReviewsCount || 0}</span>
              <CheckCircle2 className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#666666]">Total Historical</span>
          </div>
        </div>

        {/* Section 1: Assigned Review Queue */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">
                Assigned Campaigns Awaiting Review ({data?.reviewQueue?.length || 0})
              </h3>
            </div>
            <span className="text-[11px] text-[#666666]">Reviewer permitted actions: Request Changes or Forward to Manager</span>
          </div>

          {(!data?.reviewQueue || data.reviewQueue.length === 0) ? (
            <div className="p-8 text-center bg-[#F8F8FA] rounded-xl border border-[#E3E3E7] text-xs text-[#666666]">
              All assigned campaigns have been evaluated. Review queue is clear.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Campaign Name</th>
                    <th className="py-2.5 px-4">Creator</th>
                    <th className="py-2.5 px-4">Critical Issues</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Reviewer Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.reviewQueue.map((camp) => (
                    <tr key={camp._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-bold text-[#171717]">{camp.name}</td>
                      <td className="py-3 px-4 text-[#666666]">{camp.creator?.name || 'Creator'}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          (camp.criticalIssuesCount || 0) > 0
                            ? 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                            : 'bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]'
                        }`}>
                          {camp.criticalIssuesCount || 0} Critical
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]">
                          {camp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <Link
                          to={camp.scanId ? `/dashboard/scans/${camp.scanId}` : `/dashboard/campaigns/${camp._id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E3E3E7] text-[#171717] text-[11px] font-semibold hover:bg-[#F8F8FA]"
                        >
                          {camp.scanId ? 'Inspect Findings' : 'Inspect Cards'}
                        </Link>
                        <button
                          onClick={() => handleRequestChanges(camp)}
                          disabled={actionLoading}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FDF0EE] hover:bg-[#fae2df] text-[#D9534F] border border-[#F8CBC8] text-[11px] font-semibold"
                        >
                          Request Changes
                        </button>
                        <button
                          onClick={() => handleForwardToManager(camp)}
                          disabled={actionLoading || (camp.criticalIssuesCount > 0)}
                          className={`px-3 py-1.5 rounded-lg text-white text-[11px] font-bold shadow-xs transition-all ${
                            (camp.criticalIssuesCount > 0)
                              ? 'bg-[#999999] cursor-not-allowed opacity-60'
                              : 'bg-[#7764B8] hover:bg-[#6653A5]'
                          }`}
                          title={(camp.criticalIssuesCount > 0) ? 'Resolve critical proof cards before recommending' : ''}
                        >
                          Forward to Manager →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 2: Open Proof Cards & Verification Workspace */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileCheck2 className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">High-Priority Open Proof Cards</h3>
            </div>
            <Link to="/dashboard/proof-cards" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
              <span>View All Proof Cards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.openProofCards || []).slice(0, 4).map((card) => (
              <div key={card._id} className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    card.severity === 'Critical'
                      ? 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                      : 'bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]'
                  }`}>
                    {card.severity} • {card.category}
                  </span>
                  <span className="font-mono text-[10px] text-[#666666]">Score -{card.impactPoints || 25}pts</span>
                </div>
                <h4 className="font-bold text-[#171717]">{card.claimText || card.issueTitle}</h4>
                <p className="text-[11px] text-[#666666] leading-relaxed">
                  Discrepancy: {card.discrepancyReason || card.evidenceNote}
                </p>
                <div className="pt-2 border-t border-[#E3E3E7] flex items-center justify-between text-[11px]">
                  <span className="text-[#378748] font-bold">Approved Fact: {card.approvedFactValue || 'Official Spec'}</span>
                  <Link to={`/dashboard/intent-lock`} className="text-[#7764B8] font-semibold hover:underline">
                    View Diff →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}

