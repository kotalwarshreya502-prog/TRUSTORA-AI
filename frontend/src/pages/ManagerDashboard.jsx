import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Lock,
  ShieldCheck,
  ScrollText,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertTriangle,
  Zap
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchManagerData();
  }, []);

  const fetchManagerData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/manager');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Manager dashboard fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManagerApprove = async (camp) => {
    try {
      setActionLoading(true);
      if (camp.isScan) {
        const res = await api.post(`/scans/${camp.scanId || camp._id}/decision`, {
          decision: 'Final_Approve',
          comment: 'Certified by Chief Brand Governance Manager. Trust Receipt sealed.'
        });
        if (res.data?.success) {
          alert('Campaign Approved & Trust Receipt issued successfully!');
          fetchManagerData();
        }
      } else {
        const res = await api.post(`/campaigns/${camp._id}/approve`, {
          comments: 'Certified by Chief Brand Governance Manager. Trust Receipt sealed.'
        });
        if (res.data?.success) {
          alert('Campaign Approved & Trust Receipt issued successfully!');
          fetchManagerData();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleManagerRequestChanges = async (camp) => {
    const reason = prompt('Please enter the specific remediation notes for the Creator:');
    if (!reason) return;
    try {
      setActionLoading(true);
      if (camp.isScan) {
        const res = await api.post(`/scans/${camp.scanId || camp._id}/request-changes`, {
          comments: reason
        });
        if (res.data?.success) {
          alert('Changes requested. Campaign returned to Creator for remediation.');
          fetchManagerData();
        }
      } else {
        const res = await api.post(`/campaigns/${camp._id}/request-changes`, {
          comments: reason
        });
        if (res.data?.success) {
          alert('Changes requested. Campaign returned to Creator for remediation.');
          fetchManagerData();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleForwardToAdmin = async (camp) => {
    const note = prompt('Optional note for Administrator Gate review:');
    try {
      setActionLoading(true);
      if (camp.isScan) {
        const res = await api.post(`/scans/${camp.scanId || camp._id}/forward-to-admin`, { comments: note });
        if (res.data?.success) {
          alert('Campaign forwarded to Admin Approval Gate successfully!');
          fetchManagerData();
        }
      } else {
        const res = await api.post(`/campaigns/${camp._id}/forward-to-admin`, { note });
        if (res.data?.success) {
          alert('Campaign forwarded to Admin Approval Gate successfully!');
          fetchManagerData();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignReviewer = async (camp) => {
    const email = prompt('Enter Reviewer email to assign (leave empty for default reviewer@technova.io):', 'reviewer@technova.io');
    if (email === null) return;
    try {
      setActionLoading(true);
      const res = await api.post(
        camp.isScan ? `/scans/${camp.scanId || camp._id}/assign-reviewer` : `/campaigns/${camp._id}/assign-reviewer`,
        { reviewerEmail: email || 'reviewer@technova.io' }
      );
      if (res.data?.success) {
        alert(res.data.message || 'Reviewer assigned successfully!');
        fetchManagerData();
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
      <Header title="Manager Governance Dashboard" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Welcome Hero Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Managerial Authority & Sign-Off Portal</h2>
              <span className="trustora-badge-purple font-bold">Manager Portal</span>
            </div>
            <p className="text-xs text-[#666666]">
              Logged in as <strong className="text-[#171717]">{user?.name}</strong> • Sole Authorized Signatory for Final Pre-Publish Brand Approval & Trust Receipts
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Link
              to="/dashboard/knowledge-base"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all text-center"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Knowledge Base & Passports</span>
            </Link>
            <Link
              to="/dashboard/approvals"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 text-center"
            >
              <Lock className="w-3.5 h-3.5 text-[#7764B8] shrink-0" />
              <span>Final Approval Gate</span>
            </Link>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Pending Sign-Offs</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{metrics.pendingFinalApprovalsCount || 0}</span>
              <Clock className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#E6A23C] font-semibold">Reviewer Recommended</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Approved Campaigns</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.approvedCampaignsCount || 0}</span>
              <CheckCircle2 className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#378748]">Legally Certified</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Knowledge Base</span>
            <div className="text-2xl font-bold font-mono text-[#7764B8] flex items-center justify-between">
              <span>{metrics.knowledgeBaseCount || 10}</span>
              <BookOpen className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#666666]">Claim Passports Active</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Trust Receipts</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.totalTrustReceipts || 0}</span>
              <ScrollText className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#666666]">TruthDNA Sealed</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Guideline Health</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.guidelineHealthScore || 94}%</span>
              <ShieldCheck className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#666666]">Zero Critical Breaches</span>
          </div>
        </div>

        {/* Section 1: Final Approval Queue (Manager Exclusive) */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">
                Final Campaign Approval Queue ({data?.approvalQueue?.length || 0})
              </h3>
            </div>
            <span className="text-[11px] text-[#666666]">Campaigns forwarded by Reviewers awaiting your final sign-off</span>
          </div>

          {(!data?.approvalQueue || data.approvalQueue.length === 0) ? (
            <div className="p-8 text-center bg-[#F8F8FA] rounded-xl border border-[#E3E3E7] text-xs text-[#666666]">
              No campaigns waiting for final approval. Reviewers are evaluating active submissions.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Campaign Name</th>
                    <th className="py-2.5 px-4">Creator</th>
                    <th className="py-2.5 px-4">Compliance Score</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Manager Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.approvalQueue.map((camp) => (
                    <tr key={camp._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-bold text-[#171717]">{camp.name}</td>
                      <td className="py-3 px-4 text-[#666666]">{camp.creator?.name || 'Creator'}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#378748]">{camp.complianceScore || 92}%</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]">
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
                          onClick={() => handleManagerRequestChanges(camp)}
                          disabled={actionLoading}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FFF7E8] hover:bg-[#FDE1B3] border border-[#FDE1B3] text-[#E6A23C] text-[11px] font-semibold"
                        >
                          Request Changes
                        </button>
                        <button
                          onClick={() => handleForwardToAdmin(camp)}
                          disabled={actionLoading}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F0ECF8] hover:bg-[#E2DCF3] border border-[#B8AED4] text-[#7764B8] text-[11px] font-bold shadow-xs transition-all"
                        >
                          Forward to Admin
                        </button>
                        <button
                          onClick={() => handleManagerApprove(camp)}
                          disabled={actionLoading}
                          className="px-3 py-1.5 rounded-lg bg-[#378748] hover:bg-[#2e703c] text-white text-[11px] font-bold shadow-xs transition-all"
                        >
                          Approve & Issue Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 1B: Active Governance Pipeline (In-Flight Under Review) */}
        {data?.activePipeline && data.activePipeline.length > 0 && (
          <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#E6A23C]" />
                <h3 className="text-sm font-bold text-[#171717]">
                  Active Governance Pipeline ({data.activePipeline.length})
                </h3>
              </div>
              <span className="text-[11px] text-[#666666]">Campaigns currently undergoing Reviewer compliance inspection</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Campaign Name</th>
                    <th className="py-2.5 px-4">Creator</th>
                    <th className="py-2.5 px-4">Compliance Score</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.activePipeline.map((camp) => (
                    <tr key={camp._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-bold text-[#171717]">{camp.name}</td>
                      <td className="py-3 px-4 text-[#666666]">{camp.creator?.name || 'Creator'}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#171717]">{camp.complianceScore || 0}%</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]">
                          {camp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleAssignReviewer(camp)}
                          disabled={actionLoading}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F0ECF8] hover:bg-[#E2DCF3] border border-[#B8AED4] text-[#7764B8] text-[11px] font-bold shadow-xs transition-all"
                        >
                          Assign Reviewer
                        </button>
                        <Link
                          to={camp.scanId ? `/dashboard/scans/${camp.scanId}` : `/dashboard/campaigns/${camp._id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E3E3E7] text-[#171717] text-[11px] font-semibold hover:bg-[#F8F8FA]"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Section 2: Knowledge Base Passports & Recent Receipts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-[#7764B8]" />
                <h3 className="text-sm font-bold text-[#171717]">Central Knowledge Base (7 Categories)</h3>
              </div>
              <Link to="/dashboard/knowledge-base" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
                <span>Manage Facts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {['Pricing', 'Claims', 'Glossary', 'Logo', 'Compliance', 'Guidelines', 'Approved Facts'].map((cat) => (
                <div key={cat} className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">{cat}</span>
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#F0ECF8] text-[#7764B8]">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ScrollText className="w-4 h-4 text-[#378748]" />
                <h3 className="text-sm font-bold text-[#171717]">Verified Trust Receipts</h3>
              </div>
              <Link to="/dashboard/trust-receipts" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
                <span>View All Receipts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {(data?.recentReceipts || []).slice(0, 4).map((rec) => (
                <div key={rec._id} className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-[#7764B8]">{rec.receiptId}</div>
                    <div className="text-[11px] text-[#171717]">{rec.campaignName}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-[#378748] px-2 py-0.5 rounded-full bg-[#E1F0E2]">
                      CERTIFIED
                    </span>
                    <span className="text-[10px] text-[#666666] block font-mono">
                      {rec.issueTimestamp ? new Date(rec.issueTimestamp).toLocaleDateString() : 'Recent'}
                    </span>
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

