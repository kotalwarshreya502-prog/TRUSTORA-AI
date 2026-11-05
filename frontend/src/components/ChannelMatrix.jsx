import React from 'react';
import { Layers, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';

export default function ChannelMatrix({ assets = [] }) {
  const channelData = [
    {
      channel: 'Instagram',
      format: 'Story / Reel',
      discountClaim: '20% OFF (Code: NOVA20)',
      enduranceClaim: 'Up to 48 hours battery',
      language: 'English',
      status: 'Compliant',
      statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    },
    {
      channel: 'Website',
      format: 'Hero Banner',
      discountClaim: '40% OFF (Blowout)',
      enduranceClaim: 'Enterprise Workstation',
      language: 'English',
      status: 'Conflict (40% vs 20%)',
      statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    },
    {
      channel: 'Facebook',
      format: 'Sponsored Feed Ad',
      discountClaim: '40% OFF',
      enduranceClaim: 'High-Performance',
      language: 'English',
      status: 'Conflict (40% vs 20%)',
      statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    },
    {
      channel: 'Email',
      format: 'Product Newsletter',
      discountClaim: 'Standard Pricing',
      enduranceClaim: 'Lasts 7 days battery (Unverified)',
      language: 'English',
      status: 'Critical Spec Exaggeration',
      statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    },
    {
      channel: 'Marathi Ad',
      format: 'Print & Regional Ad',
      discountClaim: '५०% सवलत (50% OFF)',
      enduranceClaim: 'मर्यादित ऑफर',
      language: 'Marathi (मराठी)',
      status: 'Critical Regional Divergence',
      statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    }
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0E1629] p-6 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>Cross-Channel Consistency Matrix</span>
              <span className="text-[10px] text-teal-400 font-mono">5 Channels Monitored</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              One campaign, multiple channels: Pre-publication verification prevents contradictory promises before launch.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-bold font-mono">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>COLLISION DETECTED: 20% vs 40% vs 50%</span>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-900/40">
              <th className="py-2.5 px-3">Marketing Channel</th>
              <th className="py-2.5 px-3">Language</th>
              <th className="py-2.5 px-3">Price / Discount Claim</th>
              <th className="py-2.5 px-3">Hardware Spec Claim</th>
              <th className="py-2.5 px-3">Pre-Publish Integrity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {channelData.map((row) => (
              <tr key={row.channel} className="hover:bg-slate-800/20 transition-colors">
                <td className="py-3 px-3 font-semibold text-white flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-brand-400"></span>
                  <span>{row.channel}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({row.format})</span>
                </td>
                <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">
                  {row.language}
                </td>
                <td className="py-3 px-3 font-mono text-[11px]">
                  <span className={row.discountClaim.includes('40%') || row.discountClaim.includes('५०%') ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                    {row.discountClaim}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-300">
                  <span className={row.enduranceClaim.includes('7 days') ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                    {row.enduranceClaim}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${row.statusColor}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 rounded-lg bg-rose-950/20 border border-rose-900/40 text-xs text-rose-300 flex items-start space-x-2">
        <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
        <p>
          <strong className="font-semibold">Governance Verdict: </strong>
          Channel discordance blocks the Pre-Publish Gate. Regional ad offering 50% discount while website offers 40% and Instagram offers 20% creates customer outrage and illegal deceptive trade practice risk. Standardize all channels to 20% OFF before requesting human approval.
        </p>
      </div>
    </div>
  );
}

