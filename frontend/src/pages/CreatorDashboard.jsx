import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  Layers,
  UploadCloud,
  FileCheck2,
  Sparkles,
  ScrollText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  History,
  Send,
  FileText,
  ShieldCheck
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CreatorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCreatorData();
  }, []);

  const fetchCreatorData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/creator');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Creator dashboard fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const metrics = data?.metrics || {};

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Creator Studio & Verification Workspace" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Welcome Hero Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Creator Content Workspace</h2>
              <span className="trustora-badge-green font-bold">Creator Portal</span>
            </div>
            <p className="text-xs text-[#666666]">
              Logged in as <strong className="text-[#171717]">{user?.name}</strong> • Propose marketing campaigns, upload posters, run AI brand scans, and track approval status
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Link
              to="/dashboard/scan/new"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all text-center"
            >
              <ScanLine className="w-3.5 h-3.5 shrink-0" />
              <span>+ New Compliance Scan</span>
            </Link>
            <Link
              to="/dashboard/intent-lock"
              className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 text-center"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7764B8] shrink-0" />
              <span>Intent-Lock Studio</span>
            </Link>
          </div>
        </div>

        {/* Brand Governance Workflow Lifecycle Guide */}
        <div className="p-4 rounded-2xl bg-white border border-[#E3E3E7] shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7764B8] flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Trustora Multi-Tier Governance Lifecycle</span>
            </span>
            <span className="text-[10px] text-[#666666]">Automated Proof Cards & Cryptographic Ledgers</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-[#7764B8]">Stage 1</div>
              <div className="font-bold text-[#171717]">1. Scan Creation</div>
              <p className="text-[10px] text-[#666666]">Extract DOM vs Poster</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-[#7764B8]">Stage 2</div>
              <div className="font-bold text-[#171717]">2. Submit for Review</div>
              <p className="text-[10px] text-[#666666]">Pass to Reviewer Queue</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-[#7764B8]">Stage 3</div>
              <div className="font-bold text-[#171717]">3. Reviewer Gate</div>
              <p className="text-[10px] text-[#666666]">Verify or Request Changes</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-[#7764B8]">Stage 4</div>
              <div className="font-bold text-[#171717]">4. Manager Decision</div>
              <p className="text-[10px] text-[#666666]">Legal sign-off or forward</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#E1F0E2]/60 border border-[#C5E4C7] space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-[#378748]">Stage 5</div>
              <div className="font-bold text-[#171717]">5. Trust Receipt</div>
              <p className="text-[10px] text-[#378748]">SHA-256 Ledger Release</p>
            </div>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">My Campaigns</span>
            <div className="text-2xl font-bold font-mono text-[#171717] flex items-center justify-between">
              <span>{metrics.myCampaignsCount || 0}</span>
              <Layers className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#666666]">Total Submitted</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Admin Gate Pending</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{metrics.pendingAdminRequestsCount || 0}</span>
              <Clock className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#666666]">Awaiting Gate Pass</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Changes Requested</span>
            <div className="text-2xl font-bold font-mono text-[#D9534F] flex items-center justify-between">
              <span>{metrics.changesRequestedCount || 0}</span>
              <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
            </div>
            <span className="text-[10px] text-[#D9534F] font-semibold">Action Required</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Approved Campaigns</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.approvedCount || 0}</span>
              <CheckCircle2 className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#378748]">Published / Ready</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">My Trust Receipts</span>
            <div className="text-2xl font-bold font-mono text-[#7764B8] flex items-center justify-between">
              <span>{metrics.myTrustReceiptsCount || 0}</span>
              <ScrollText className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#7764B8] font-semibold">Verified Proofs</span>
          </div>
        </div>

        {/* Section 1: Action Required — Changes Requested */}
        {(data?.changesRequested && data.changesRequested.length > 0) && (
          <div className="p-6 rounded-2xl bg-[#FFF7E8] border border-[#FDE1B3] shadow-card space-y-4">
            <div className="flex items-center space-x-2 text-[#E6A23C]">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-bold text-[#171717]">
                Action Required: Remediation Requested by Reviewer ({data.changesRequested.length})
              </h3>
            </div>
            <p className="text-xs text-[#666666]">
              Reviewers have identified discrepancies. Use the Intent-Lock Studio to surgically accept or modify suggested corrections.
            </p>

            <div className="space-y-2">
              {data.changesRequested.map((camp) => (
                <div key={camp._id} className="p-4 rounded-xl bg-white border border-[#E3E3E7] flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-[#171717]">{camp.name}</h4>
                    <p className="text-[11px] text-[#666666]">
                      Reviewer Note: {camp.reviewerComments?.[camp.reviewerComments.length - 1]?.comment || 'Please update pricing or claims.'}
                    </p>
                  </div>
                  <Link
                    to={`/dashboard/campaigns/${camp._id}`}
                    className="px-3 py-1.5 rounded-lg bg-[#7764B8] hover:bg-[#6653A5] text-white text-[11px] font-semibold transition-all"
                  >
                    Resolve in Studio →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: My Campaigns Table */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">My Campaigns & Verification Pipeline</h3>
            </div>
            <Link to="/dashboard/campaigns" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
              <span>View All Campaigns</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {(!data?.myCampaigns || data.myCampaigns.length === 0) ? (
            <div className="p-8 text-center bg-[#F8F8FA] rounded-xl border border-[#E3E3E7] text-xs text-[#666666]">
              No campaigns created yet. Click "+ New Compliance Scan" above to verify your first campaign.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Campaign Name</th>
                    <th className="py-2.5 px-4">Target Channel</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Score</th>
                    <th className="py-2.5 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.myCampaigns.map((camp) => (
                    <tr key={camp._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-bold text-[#171717]">{camp.name}</td>
                      <td className="py-3 px-4 text-[#666666]">{camp.marketingChannel || 'Multi-Channel'}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          camp.status === 'Approved'
                            ? 'bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]'
                            : camp.status === 'Changes_Requested'
                            ? 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                            : 'bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]'
                        }`}>
                          {camp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#171717]">
                        {camp.complianceScore ? `${camp.complianceScore}%` : 'Pending AI'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          to={camp.scanId ? `/dashboard/scans/${camp.scanId}` : `/dashboard/campaigns/${camp._id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E3E3E7] text-[#171717] text-[11px] font-semibold hover:bg-[#F8F8FA]"
                        >
                          {camp.scanId ? 'Open Scan' : 'Open Campaign'}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: My Cryptographic Trust Receipts */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ScrollText className="w-4 h-4 text-[#378748]" />
              <h3 className="text-sm font-bold text-[#171717]">My Issued Trust Receipts ({data?.myReceipts?.length || 0})</h3>
            </div>
            <Link to="/dashboard/trust-receipts" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
              <span>View All Receipts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.myReceipts || []).slice(0, 3).map((rec) => (
              <div key={rec._id} className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#7764B8]">{rec.receiptId}</span>
                  <span className="text-[10px] font-bold text-[#378748] bg-[#E1F0E2] px-2 py-0.5 rounded-full">
                    CERTIFIED
                  </span>
                </div>
                <h4 className="font-bold text-[#171717] truncate">{rec.campaignName}</h4>
                <div className="pt-2 border-t border-[#E3E3E7] flex items-center justify-between text-[11px] text-[#666666]">
                  <span>Signatory: {rec.signatories?.approver?.name || 'Manager'}</span>
                  <Link to={`/verify-receipt/${rec.receiptId}`} className="text-[#7764B8] font-semibold hover:underline">
                    Verify →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Creator Immutable Activity Log & Audit Ledger */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <History className="w-4 h-4 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">Creator Activity Log (MongoDB Audit Ledger)</h3>
            </div>
            <Link to="/dashboard/audit-logs" className="text-xs text-[#7764B8] hover:underline font-semibold flex items-center space-x-1">
              <span>View Full Audit Ledger</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-xs text-[#666666]">
            Every scan creation, upload, review submission, and remediation action performed by you is cryptographically recorded in MongoDB.
          </p>

          {(!data?.activityLogs || data.activityLogs.length === 0) ? (
            <div className="p-6 text-center bg-[#F8F8FA] rounded-xl border border-[#E3E3E7] text-xs text-[#666666]">
              No activity logs recorded yet. Create or submit a scan to begin your cryptographic audit trail.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E3E7] text-[10px] uppercase tracking-wider text-[#666666] bg-[#F8F8FA]">
                    <th className="py-2.5 px-4">Event ID / Hash</th>
                    <th className="py-2.5 px-4">Action</th>
                    <th className="py-2.5 px-4">Details</th>
                    <th className="py-2.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {data.activityLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-[#F8F8FA]/60">
                      <td className="py-3 px-4 font-mono text-[10px] text-[#7764B8]">
                        {log.tamperHash ? log.tamperHash.slice(0, 16) + '...' : log._id.slice(-8)}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#171717]">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F0ECF8] text-[#7764B8]">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#666666] max-w-md truncate">
                        {log.details || log.action}
                      </td>
                      <td className="py-3 px-4 text-[#666666] whitespace-nowrap text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

