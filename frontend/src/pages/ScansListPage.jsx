import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Filter,
  Plus,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Building,
  Globe,
  ExternalLink
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ScansListPage() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState({
    newRequests: 0,
    pendingReviews: 0,
    verifiedIssues: 0,
    rejectedFindings: 0,
    approvedCorrections: 0,
    completedScans: 0,
    averageComplianceScore: 88,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [scansRes, statsRes] = await Promise.all([
        api.get('/scans', { params: { status: statusFilter, search: searchQuery } }),
        api.get('/scans/stats'),
      ]);

      if (scansRes.data.success) {
        setScans(scansRes.data.scans || []);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.stats || {});
      }
    } catch (err) {
      console.error('Failed to load compliance scans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, searchQuery]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED_FOR_PUBLICATION':
      case 'APPROVED':
        return <span className="trustora-badge-green">● APPROVED</span>;
      case 'SUBMITTED_FOR_REVIEW':
      case 'PENDING_REVIEWER':
      case 'Pending_Reviewer':
        return <span className="trustora-badge-purple">● SUBMITTED FOR REVIEW</span>;
      case 'PENDING_MANAGER_APPROVAL':
      case 'Pending_Manager_Approval':
        return <span className="trustora-badge-warning">● PENDING MANAGER</span>;
      case 'PENDING_ADMIN_REVIEW':
      case 'Pending_Admin_Review':
        return <span className="trustora-badge-purple">● PENDING ADMIN REVIEW</span>;
      case 'UNDER_ADMIN_REVIEW':
      case 'In_Review':
      case 'Under_Review':
        return <span className="trustora-badge-warning">● UNDER REVIEW</span>;
      case 'CORRECTION_REQUIRED':
      case 'Changes_Requested':
        return <span className="trustora-badge-warning">● CHANGES REQUIRED</span>;
      case 'REJECTED':
      case 'Rejected':
        return <span className="trustora-badge-error">● REJECTED</span>;
      default:
        return <span className="trustora-badge-gray">● {status}</span>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E3E3E7] gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-[#171717]">Brand Compliance Scans</h1>
            <span className="trustora-badge-purple">WEBSITE VS POSTER</span>
          </div>
          <p className="text-xs text-[#666666] mt-1">
            Centralized queue of advertising posters verified against official website knowledge.
          </p>
        </div>

        <Link
          to="/dashboard/scan/new"
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Compliance Scan</span>
        </Link>
      </div>

      {/* Admin KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7764B8]">New Requests</span>
          <div className="text-2xl font-black text-[#171717] mt-1">{stats.newRequests}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E6A23C]">Pending Reviews</span>
          <div className="text-2xl font-black text-[#E6A23C] mt-1">{stats.pendingReviews}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D9534F]">Verified Issues</span>
          <div className="text-2xl font-black text-[#D9534F] mt-1">{stats.verifiedIssues}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#378748]">Approved Corrections</span>
          <div className="text-2xl font-black text-[#378748] mt-1">{stats.approvedCorrections}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#666666]">Rejected Findings</span>
          <div className="text-2xl font-black text-[#666666] mt-1">{stats.rejectedFindings}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#378748]">Completed Scans</span>
          <div className="text-2xl font-black text-[#378748] mt-1">{stats.completedScans}</div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#E3E3E7] shadow-card">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company, campaign, or Scan ID..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs text-[#171717] focus:outline-none focus:border-[#7764B8]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#666666]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs text-[#171717] focus:outline-none focus:border-[#7764B8]"
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED_FOR_REVIEW">Submitted for Review</option>
            <option value="PENDING_REVIEWER">Pending Reviewer</option>
            <option value="PENDING_MANAGER_APPROVAL">Pending Manager</option>
            <option value="PENDING_ADMIN_REVIEW">Pending Admin Review</option>
            <option value="UNDER_ADMIN_REVIEW">Under Admin Review</option>
            <option value="CORRECTION_REQUIRED">Correction Required</option>
            <option value="APPROVED_FOR_PUBLICATION">Approved for Publication</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Scans Table */}
      <div className="trustora-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#7764B8]">
            <div className="w-6 h-6 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <span>Loading compliance scans...</span>
          </div>
        ) : scans.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Layers className="w-10 h-10 text-[#B8AED4] mx-auto" />
            <h3 className="text-sm font-bold text-[#171717]">No Compliance Scans Found</h3>
            <p className="text-xs text-[#666666]">
              {statusFilter || searchQuery ? 'Try adjusting your filters or search terms.' : 'Submit your first website vs poster scan to inspect proof cards.'}
            </p>
            <Link
              to="/dashboard/scan/new"
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#7764B8] text-white text-xs font-semibold shadow-subtle"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Compliance Scan</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FA] text-[#666666] border-b border-[#E3E3E7] font-semibold text-[11px]">
                <tr>
                  <th className="py-3 px-4">Scan ID & Date</th>
                  <th className="py-3 px-4">Company & Website</th>
                  <th className="py-3 px-4">Campaign Name</th>
                  <th className="py-3 px-4">Compliance Score</th>
                  <th className="py-3 px-4">Proof Cards</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3E7]">
                {scans.map((s) => (
                  <tr key={s.scanId} className="hover:bg-[#F8F8FA]/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-[#7764B8]">{s.scanId}</div>
                      <div className="text-[10px] text-[#666666]">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#171717]">{s.companyName}</div>
                      <a
                        href={s.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-[#666666] hover:text-[#7764B8] hover:underline flex items-center space-x-1"
                      >
                        <span className="truncate max-w-[150px]">{s.websiteUrl.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                      </a>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-medium text-[#171717]">{s.campaignName}</span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5">
                        <span className={`font-bold ${s.complianceScore >= 80 ? 'text-[#378748]' : s.complianceScore >= 50 ? 'text-[#E6A23C]' : 'text-[#D9534F]'}`}>
                          {s.complianceScore}%
                        </span>
                        <div className="w-16 bg-[#E3E3E7] h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${s.complianceScore >= 80 ? 'bg-[#378748]' : s.complianceScore >= 50 ? 'bg-[#E6A23C]' : 'bg-[#D9534F]'}`}
                            style={{ width: `${s.complianceScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1 text-[11px]">
                        <span className="font-bold text-[#171717]">{s.proofCards ? s.proofCards.length : 0} Cards</span>
                        {s.criticalCount > 0 && (
                          <span className="text-[10px] font-bold text-[#D9534F] bg-[#FDF0EE] px-1.5 rounded">
                            {s.criticalCount} Critical
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(s.status)}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/dashboard/scans/${s.scanId}`}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-[#7764B8] hover:text-[#6653A5] bg-[#F0ECF8] hover:bg-[#E2DCF3] px-3 py-1.5 rounded-lg transition-all"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

