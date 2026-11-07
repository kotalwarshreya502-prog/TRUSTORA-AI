import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Languages,
  CheckCircle2,
  Users,
  ShieldCheck,
  BookOpen,
  HelpCircle,
  FileText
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
  Cell,
  PieChart,
  Pie
} from 'recharts';
import Header from '../components/Header';
import api from '../api/client';

export default function InsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await api.get('/insights');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Insights fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#7764B8', '#378748', '#D9534F', '#E6A23C', '#2A68C2', '#9381C9'];

  if (loading || !data) {
    return (
      <div className="flex-1 pb-16 bg-[#F8F8FA]">
        <Header title="Analytics & Guideline Health" />
        <div className="p-12 text-center text-[#666666] text-xs">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-6 h-6 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
            <span>Loading enterprise analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  const { metrics, issueDistribution = [], complianceTrends = [], languageStats, guidelineHealth, teamPerformance = [] } = data;

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Analytics & Guideline Health" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Banner */}
        <div className="trustora-card p-6 space-y-2 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-[#7764B8]" />
              <h2 className="text-xl font-bold text-[#171717]">Guideline Health & Compliance Intelligence</h2>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-bold self-start sm:self-auto">
              Guideline Health: {guidelineHealth?.overallHealthScore || 94}%
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Identifies systemic brand issues before they repeat. Analyzes frequently misunderstood rules, conflicting policies, Indic language consistency, and team velocity.
          </p>
        </div>

        {/* Charts: Trends & Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="trustora-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-[#7764B8]" />
              <span>Compliance Score Trajectory Over Time</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={complianceTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7764B8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7764B8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#999999" fontSize={11} tickLine={false} />
                  <YAxis stroke="#999999" fontSize={11} tickLine={false} domain={[50, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#E3E3E7', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="score" stroke="#7764B8" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGlow)" name="Compliance Score %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="trustora-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
              <span>Repeated Brand Violations by Category</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={issueDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis dataKey="name" stroke="#999999" fontSize={9} angle={-15} textAnchor="end" tickLine={false} />
                  <YAxis stroke="#999999" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#E3E3E7', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {issueDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* GUIDELINE HEALTH SECTION */}
        <div className="trustora-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-[#7764B8]" />
              <h3 className="text-base font-bold text-[#171717]">Guideline Health System</h3>
            </div>
            <span className="text-xs text-[#7764B8] font-mono font-bold">
              Health Index: {guidelineHealth?.overallHealthScore || 94}/100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {guidelineHealth?.frequentlyViolatedRules?.map((rule) => (
              <div key={rule.passport} className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#7764B8] font-bold">[{rule.passport}]</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8] font-bold">
                    {rule.status}
                  </span>
                </div>
                <h4 className="font-bold text-[#171717] text-[11px]">{rule.rule}</h4>
                <p className="text-[10px] text-[#666666]">
                  Violations: <strong className="text-[#D9534F]">{rule.violationsCount} times</strong>
                </p>
                <div className="p-2 rounded-lg bg-white border border-[#E3E3E7] text-[10px] text-[#171717]">
                  <strong className="text-[#7764B8]">Recommendation: </strong>
                  {rule.recommendation}
                </div>
              </div>
            ))}
          </div>

          {/* Conflicting Guidelines */}
          {guidelineHealth?.conflictingGuidelines?.length > 0 && (
            <div className="p-4 rounded-xl bg-[#FFF7E8] border border-[#FDE1B3] text-xs space-y-1">
              <div className="flex items-center space-x-2 font-bold text-[#E6A23C]">
                <AlertTriangle className="w-4 h-4 text-[#E6A23C]" />
                <span>Internal Guideline Conflict Identified</span>
              </div>
              <p className="text-[#666666] text-[11px]">{guidelineHealth.conflictingGuidelines[0].conflict}</p>
            </div>
          )}
        </div>

        {/* REGIONAL LOCALIZATION & INDIC MARATHI ANALYTICS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="trustora-card p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <Languages className="w-5 h-5 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">Indic & Marathi Localization Health</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
                <span className="text-[10px] text-[#666666] block font-sans">MARATHI DISCREPANCIES</span>
                <span className="text-xl font-bold text-[#D9534F]">{languageStats?.marathiDiscrepanciesDetected || 2}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
                <span className="text-[10px] text-[#666666] block font-sans">INDIC SCRIPT ALIGNMENT</span>
                <span className="text-xl font-bold text-[#378748]">{languageStats?.indicScriptAlignmentScore || 92}%</span>
              </div>
            </div>
            <p className="text-[11px] text-[#666666]">
              <strong className="text-[#171717]">Primary regional friction: </strong>
              {languageStats?.topRegionalViolation || 'Discount percentage discrepancy between English and Marathi poster copy.'}
            </p>
          </div>

          {/* Team Performance */}
          <div className="trustora-card p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-[#7764B8]" />
              <h3 className="text-sm font-bold text-[#171717]">Governance Team Velocity</h3>
            </div>
            <div className="space-y-2 text-xs">
              {teamPerformance?.map((member) => (
                <div key={member.name} className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-[#171717] text-[11px]">{member.name}</h5>
                    <p className="text-[10px] text-[#666666]">{member.role}</p>
                  </div>
                  <div className="text-right text-[10px] font-mono">
                    <span className="text-[#7764B8] font-bold block">
                      {member.campaignsApproved
                        ? `${member.campaignsApproved} Approved`
                        : member.issuesFlagged
                        ? `${member.issuesFlagged} Flagged`
                        : `${member.modelsTuned || 5} Tuned`}
                    </span>
                    <span className="text-[#999999]">
                      {member.avgReviewHours ? `${member.avgReviewHours}h avg review` : `Accuracy: ${member.accuracyRate || '98%'}`}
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
