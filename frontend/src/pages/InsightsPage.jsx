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
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.warn('Insights fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366F1', '#14B8A6', '#F43F5E', '#F59E0B', '#3B82F6', '#8B5CF6'];

  if (loading || !data) {
    return (
      <div className="flex-1 pb-16">
        <Header title="Insights & Guideline Health" />
        <div className="p-12 text-center text-slate-400">Loading enterprise analytics...</div>
      </div>
    );
  }

  const { metrics, issueDistribution, complianceTrends, languageStats, guidelineHealth, teamPerformance } = data;

  return (
    <div className="flex-1 pb-16">
      <Header title="Analytics & Guideline Health" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-8">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-2 shadow-card">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-bold text-white">Guideline Health & Compliance Intelligence</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Guideline Health: {guidelineHealth?.overallHealthScore}%
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Identifies systemic brand issues before they repeat. Analyzes frequently misunderstood rules, conflicting policies, Indic language consistency, and team velocity.
          </p>
        </div>

        {/* Charts: Trends & Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-3 shadow-card">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-brand-400" />
              <span>Compliance Score Trajectory Over Time</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={complianceTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} domain={[50, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="score" stroke="#14B8A6" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGlow)" name="Compliance Score %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-3 shadow-card">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Repeated Brand Violations by Category</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={issueDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis dataKey="name" stroke="#64748B" fontSize={9} angle={-15} textAnchor="end" tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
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
        <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-teal-400" />
              <h3 className="text-base font-bold text-white">Guideline Health System</h3>
            </div>
            <span className="text-xs text-teal-400 font-mono font-bold">
              Health Index: {guidelineHealth?.overallHealthScore}/100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {guidelineHealth?.frequentlyViolatedRules?.map(rule => (
              <div key={rule.passport} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-brand-300 font-bold">[{rule.passport}]</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    {rule.status}
                  </span>
                </div>
                <h4 className="font-bold text-white text-[11px]">{rule.rule}</h4>
                <p className="text-[10px] text-slate-400">Violations: <strong className="text-rose-400">{rule.violationsCount} times</strong></p>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800 text-[10px] text-slate-300">
                  <strong className="text-teal-300">Recommendation: </strong>
                  {rule.recommendation}
                </div>
              </div>
            ))}
          </div>

          {/* Conflicting Guidelines */}
          {guidelineHealth?.conflictingGuidelines?.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs space-y-1">
              <div className="flex items-center space-x-2 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Internal Guideline Conflict Identified</span>
              </div>
              <p className="text-slate-300 text-[11px]">
                {guidelineHealth.conflictingGuidelines[0].conflict}
              </p>
            </div>
          )}
        </div>

        {/* REGIONAL LOCALIZATION & INDIC MARATHI ANALYTICS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
            <div className="flex items-center space-x-2">
              <Languages className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold text-white">Indic & Marathi Localization Health</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">MARATHI DISCREPANCIES</span>
                <span className="text-xl font-bold text-rose-400">{languageStats?.marathiDiscrepanciesDetected || 2}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">INDIC SCRIPT ALIGNMENT</span>
                <span className="text-xl font-bold text-emerald-400">{languageStats?.indicScriptAlignmentScore || 92}%</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-300">
              <strong className="text-slate-400">Primary regional friction: </strong>
              {languageStats?.topRegionalViolation}
            </p>
          </div>

          {/* Team Performance */}
          <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Governance Team Velocity</h3>
            </div>
            <div className="space-y-2 text-xs">
              {teamPerformance?.map(member => (
                <div key={member.name} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-white text-[11px]">{member.name}</h5>
                    <p className="text-[10px] text-slate-400">{member.role}</p>
                  </div>
                  <div className="text-right text-[10px] font-mono">
                    <span className="text-teal-300 block">{member.campaignsApproved ? `${member.campaignsApproved} Approved` : member.issuesFlagged ? `${member.issuesFlagged} Flagged` : `${member.modelsTuned} Tuned`}</span>
                    <span className="text-slate-500">{member.avgReviewHours ? `${member.avgReviewHours}h avg review` : `Accuracy: ${member.accuracyRate}`}</span>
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

