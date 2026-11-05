import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Lock,
  Clock,
  ScanLine,
  Building,
  Globe,
  Plus
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function OverviewPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalCampaigns: 2,
    approvedCampaigns: 1,
    pendingReviews: 1,
    criticalIssuesCount: 4,
    overallComplianceScore: 88,
  });
  const [scanStats, setScanStats] = useState({
    newRequests: 0,
    pendingReviews: 0,
    verifiedIssues: 0,
    completedScans: 0,
  });
  const [recentScans, setRecentScans] = useState([]);
  const [trends, setTrends] = useState([]);
  const [recentProofCards, setRecentProofCards] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [insRes, statsRes, scansRes, pcRes] = await Promise.all([
        api.get('/insights').catch(() => ({ data: {} })),
        api.get('/scans/stats').catch(() => ({ data: {} })),
        api.get('/scans').catch(() => ({ data: {} })),
        api.get('/proof-cards?severity=Critical&status=Open').catch(() => ({ data: {} })),
      ]);

      if (insRes.data?.success) {
        setMetrics(insRes.data.metrics);
        setTrends(insRes.data.complianceTrends || []);
      }

      if (statsRes.data?.success) {
        setScanStats(statsRes.data.stats || {});
      }

      if (scansRes.data?.success) {
        setRecentScans((scansRes.data.scans || []).slice(0, 5));
      }

      if (pcRes.data?.success) {
        setRecentProofCards((pcRes.data.proofCards || []).slice(0, 3));
      }
    } catch (err) {
      console.warn('Dashboard fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED_FOR_PUBLICATION':
      case 'APPROVED':
        return <span className="trustora-badge-green">● APPROVED</span>;
      case 'PENDING_ADMIN_REVIEW':
        return <span className="trustora-badge-purple">● PENDING REVIEW</span>;
      case 'UNDER_ADMIN_REVIEW':
        return <span className="trustora-badge-warning">● UNDER REVIEW</span>;
      case 'CORRECTION_REQUIRED':
        return <span className="trustora-badge-warning">● CHANGES REQ</span>;
      case 'REJECTED':
        return <span className="trustora-badge-error">● REJECTED</span>;
      default:
        return <span className="trustora-badge-gray">● {status}</span>;
    }
  };

  const COLORS = ['#7764B8', '#378748', '#D9534F', '#E6A23C', '#6653A5'];

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Governance Overview" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Welcome & New Scan Action Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Welcome back, {user?.name || 'Administrator'}</h2>
              <span className="trustora-badge-purple font-bold">
                {user?.role || 'Admin'}
              </span>
            </div>
            <p className="text-xs text-[#666666]">
              Workspace: <strong className="text-[#171717]">TechNova Global</strong> • Active Governance Engine: <span className="text-[#378748] font-bold">Online</span>
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/dashboard/scan/new"
              className="px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center space-x-1.5 transition-all"
            >
              <ScanLine className="w-4 h-4" />
              <span>+ New Brand Compliance Scan</span>
            </Link>
            <Link
              to="/dashboard/scans"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-xs transition-colors flex items-center space-x-1.5"
            >
              <span>View All Scans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 5 KPI Stat Widgets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          
          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Compliance Score</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.overallComplianceScore || 88}%</span>
              <ShieldCheck className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#666666]">Organization Health</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Total Scans</span>
            <div className="text-2xl font-bold font-mono text-[#171717] flex items-center justify-between">
              <span>{recentScans.length > 0 ? recentScans.length : metrics.totalCampaigns}</span>
              <Layers className="w-4 h-4 text-[#7764B8]" />
            </div>
            <span className="text-[10px] text-[#666666]">Website vs Poster</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Pending Reviews</span>
            <div className="text-2xl font-bold font-mono text-[#E6A23C] flex items-center justify-between">
              <span>{scanStats.pendingReviews || metrics.pendingReviews}</span>
              <Clock className="w-4 h-4 text-[#E6A23C]" />
            </div>
            <span className="text-[10px] text-[#666666]">Admin Queue</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Verified Issues</span>
            <div className="text-2xl font-bold font-mono text-[#D9534F] flex items-center justify-between">
              <span>{scanStats.verifiedIssues || metrics.criticalIssuesCount}</span>
              <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
            </div>
            <span className="text-[10px] text-[#D9534F] font-semibold">Pre-Publish Blocked</span>
          </div>

          <div className="trustora-card p-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#666666]">Approved Campaigns</span>
            <div className="text-2xl font-bold font-mono text-[#378748] flex items-center justify-between">
              <span>{metrics.approvedCampaigns || 1}</span>
              <CheckCircle2 className="w-4 h-4 text-[#378748]" />
            </div>
            <span className="text-[10px] text-[#666666]">Trust Receipts Issued</span>
          </div>

        </div>

        {/* Live Scans Queue Table */}
        <div className="trustora-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <ScanLine className="w-4 h-4 text-[#7764B8]" />
                <span>Recent Website vs. Poster Compliance Scans</span>
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Advertising assets analyzed against official company website intelligence
              </p>
            </div>
            <Link
              to="/dashboard/scan/new"
              className="text-xs font-bold text-[#7764B8] hover:text-[#6653A5] flex items-center space-x-1"
            >
              <span>+ New Scan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#666666] space-y-2">
              <p>No compliance scans submitted yet.</p>
              <Link
                to="/dashboard/scan/new"
                className="inline-block px-3 py-1.5 rounded-lg bg-[#7764B8] text-white font-semibold text-xs"
              >
                Launch First Scan
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8FA] text-[#666666] border-b border-[#E3E3E7] font-semibold text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3">Scan ID</th>
                    <th className="py-2.5 px-3">Company & Website</th>
                    <th className="py-2.5 px-3">Campaign</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Proof Cards</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {recentScans.map((s) => (
                    <tr key={s.scanId} className="hover:bg-[#F8F8FA]/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-[#7764B8]">{s.scanId}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#171717]">{s.companyName}</div>
                        <div className="text-[10px] text-[#666666] truncate max-w-[140px]">{s.websiteUrl}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#171717] font-medium">{s.campaignName}</td>
                      <td className="py-2.5 px-3">
                        <span className={`font-bold ${s.complianceScore >= 80 ? 'text-[#378748]' : s.complianceScore >= 50 ? 'text-[#E6A23C]' : 'text-[#D9534F]'}`}>
                          {s.complianceScore}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#666666]">
                        {s.proofCards ? s.proofCards.length : 0} Cards
                      </td>
                      <td className="py-2.5 px-3">
                        {getStatusBadge(s.status)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Link
                          to={`/dashboard/scans/${s.scanId}`}
                          className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#7764B8] hover:text-[#6653A5] bg-[#F0ECF8] hover:bg-[#E2DCF3] px-2.5 py-1 rounded-lg transition-all"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 2-Col Bottom Row: Compliance Trends & Critical Proof Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Trends Area Chart */}
          <div className="trustora-card p-6 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E3E3E7]">
              <div>
                <h3 className="text-xs font-bold text-[#171717]">Compliance Velocity & Trend</h3>
                <p className="text-[11px] text-[#666666]">30-day pre-publication pass rate trajectory</p>
              </div>
              <span className="trustora-badge-green text-[10px]">+14% MoM</span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends.length > 0 ? trends : [
                  { date: 'Oct 01', score: 62 },
                  { date: 'Oct 08', score: 71 },
                  { date: 'Oct 15', score: 78 },
                  { date: 'Oct 22', score: 84 },
                  { date: 'Oct 29', score: 89 },
                  { date: 'Nov 04', score: 94 },
                ]}>
                  <defs>
                    <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7764B8" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#7764B8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#666666" fontSize={10} tickLine={false} />
                  <YAxis stroke="#666666" fontSize={10} domain={[40, 100]} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E3E3E7', borderRadius: '12px', fontSize: '11px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#7764B8" strokeWidth={2} fill="url(#purpleGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Critical Open Proof Cards Alert */}
          <div className="trustora-card p-6 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E3E3E7]">
              <div>
                <h3 className="text-xs font-bold text-[#171717]">Open Critical Gate Blocks</h3>
                <p className="text-[11px] text-[#666666]">Issues preventing immediate publication release</p>
              </div>
              <Link to="/dashboard/proof-cards" className="text-[11px] font-semibold text-[#7764B8] hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-2.5">
              {recentProofCards.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#378748] bg-[#E1F0E2] rounded-xl border border-[#C5E4C7]">
                  <CheckCircle2 className="w-5 h-5 mx-auto mb-1" />
                  <span>No Critical Pre-Publish Blocks detected! All verified facts are in alignment.</span>
                </div>
              ) : (
                recentProofCards.map((pc, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#FDF0EE]/50 border border-[#F8CBC8] space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#171717]">{pc.title}</span>
                      <span className="trustora-badge-error text-[10px]">Critical</span>
                    </div>
                    <p className="text-[11px] text-[#666666] line-clamp-1">{pc.detectedProblem || pc.explanation}</p>
                    <div className="text-[10px] text-[#7764B8] font-semibold">
                      Source Claim: {pc.approvedSourceId || 'CP-PRC-101'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
