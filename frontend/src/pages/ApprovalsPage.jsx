import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Clock,
  ScanLine,
  Building,
  Globe,
  ExternalLink
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ApprovalsPage() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApprovalQueue();
  }, []);

  const fetchApprovalQueue = async () => {
    try {
      setLoading(true);
      const [scansRes, campRes] = await Promise.all([
        api.get('/scans').catch(() => ({ data: {} })),
        api.get('/campaigns').catch(() => ({ data: {} })),
      ]);

      if (scansRes.data?.success) {
        setScans(scansRes.data.scans || []);
      }
      if (campRes.data?.success) {
        setCampaigns(campRes.data.campaigns || []);
      }
    } catch (err) {
      console.warn('Fetch approvals:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const pendingScans = scans.filter(s =>
    ['PENDING_ADMIN_REVIEW', 'UNDER_ADMIN_REVIEW', 'CORRECTION_REQUIRED', 'SUBMITTED_FOR_REVIEW', 'PENDING_REVIEWER', 'Pending_Reviewer', 'NEEDS_REVIEW', 'In_Review', 'PENDING_MANAGER_APPROVAL', 'Pending_Manager_Approval', 'Pending_Admin_Review'].includes(s.status)
  );

  const pendingCampaigns = campaigns.filter(c =>
    ['Submitted', 'AI_Reviewed', 'Changes_Requested', 'Resubmitted', 'Recommended', 'In_Review', 'Pending_Reviewer', 'Pending_Manager', 'Pending_Manager_Approval', 'Pending_Admin_Review', 'SUBMITTED_FOR_REVIEW', 'Submitted_for_Review'].includes(c.status)
  );

  const isAdminOrManager = user && ['Admin', 'Manager'].includes(user.role);

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Pre-Publish Gate & Approvals" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Banner */}
        <div className="trustora-card p-6 space-y-2 border-2 border-[#7764B8] bg-white">
          <div className="flex items-center space-x-2">
            <Lock className="w-5 h-5 text-[#7764B8]" />
            <h2 className="text-lg font-bold text-[#171717]">Pre-Publish Gate & Administrative Sign-Off</h2>
            <span className="trustora-badge-purple">
              Mandatory Human Authorization
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Core Security Rule: AI never publishes campaigns or approves advertising materials independently. Only authorized administrators and brand managers can authorize release after inspecting all generated Proof Cards.
          </p>
        </div>

        {/* Section 1: Website vs Poster Compliance Scans Awaiting Admin Review */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <ScanLine className="w-4 h-4 text-[#7764B8]" />
              <span>Compliance Scan Reviews ({pendingScans.length})</span>
            </h3>
            <Link
              to="/dashboard/scan/new"
              className="text-xs font-bold text-[#7764B8] hover:underline"
            >
              + Submit New Scan
            </Link>
          </div>

          {pendingScans.length === 0 ? (
            <div className="trustora-card p-8 text-center text-xs text-[#378748] bg-[#E1F0E2]/40 border-[#C5E4C7]">
              <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-[#378748]" />
              <p className="font-bold">No compliance scans currently pending administrator sign-off.</p>
              <p className="text-[11px] text-[#666666] mt-0.5">All submitted posters have been verified and processed.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingScans.map((s) => (
                <div key={s.scanId} className="trustora-card p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="trustora-badge-purple font-mono">
                      {s.scanId}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      s.criticalCount > 0 ? 'bg-[#FDF0EE] text-[#D9534F]' : 'bg-[#FFF7E8] text-[#E6A23C]'
                    }`}>
                      {s.criticalCount > 0 ? `${s.criticalCount} Critical Mismatches` : 'Review Required'}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#171717]">{s.campaignName}</h4>
                    <p className="text-xs text-[#666666] flex items-center space-x-1.5 mt-0.5">
                      <span>{s.companyName}</span>
                      <span>•</span>
                      <span className="truncate max-w-[200px]">{s.websiteUrl}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Compliance Score:</span>
                      <span className={`font-bold ${s.complianceScore >= 80 ? 'text-[#378748]' : 'text-[#D9534F]'}`}>
                        {s.complianceScore}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Proof Cards Generated:</span>
                      <span className="font-bold text-[#171717]">{s.proofCards ? s.proofCards.length : 0}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-[#E3E3E7]">
                    <span className="text-[11px] text-[#666666]">
                      Submitted: {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                    <Link
                      to={`/dashboard/scans/${s.scanId}`}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle transition-all"
                    >
                      <span>Inspect & Authorize</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Multi-Asset Campaign Review Queue */}
        <div className="space-y-4 pt-4 border-t border-[#E3E3E7]">
          <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
            <Clock className="w-4 h-4 text-[#E6A23C]" />
            <span>Campaign Gate Queue ({pendingCampaigns.length})</span>
          </h3>

          {pendingCampaigns.length === 0 ? (
            <div className="trustora-card p-8 text-center text-xs text-[#378748] bg-[#E1F0E2]/40 border-[#C5E4C7]">
              <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-[#378748]" />
              <p className="font-bold">No multi-asset campaigns currently waiting in gate queue.</p>
              <p className="text-[11px] text-[#666666] mt-0.5">All campaigns have been processed or are in draft status.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingCampaigns.map(camp => (
                <div key={camp._id} className="trustora-card p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="trustora-badge-warning font-mono">
                      {camp.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] font-mono text-[#666666]">
                      Version v{camp.currentVersion}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#171717]">{camp.name}</h4>
                    <p className="text-xs text-[#666666] mt-0.5 line-clamp-1">{camp.description}</p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-[#E3E3E7]">
                    <span className="text-[11px] text-[#666666]">
                      Channels: {camp.marketingChannel || 'Multi-Channel'}
                    </span>
                    <Link
                      to={`/dashboard/campaigns/${camp._id}`}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-xs font-semibold transition-all"
                    >
                      <span>View Campaign</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
