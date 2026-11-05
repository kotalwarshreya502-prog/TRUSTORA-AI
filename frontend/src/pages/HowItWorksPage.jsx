import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Lock, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Import & Authorize One Source of Truth',
      desc: 'Legal, Brand, and Product teams import official brand guidelines, technical spec sheets, pricing schedules, approved logos, and allowed marketing claims. Each record generates a Claim Passport ID.',
      badge: 'Knowledge Base Setup'
    },
    {
      num: '02',
      title: 'Upload Whole Multi-Channel Campaigns',
      desc: 'Campaign creators upload deliverables for all targeted channels simultaneously: Instagram stories, website hero banners, Facebook carousels, email newsletters, and Marathi regional press ads.',
      badge: 'Multi-Format Ingestion'
    },
    {
      num: '03',
      title: 'Deep AI Anomaly & Cross-Channel Review',
      desc: 'Deterministic rules audit exact prices and banned terms. Indic NLP examines Marathi grammar and numeral discounts. OCR parses typography in creative files. Cross-channel matrix flags conflicting offers.',
      badge: 'AI Brand Review'
    },
    {
      num: '04',
      title: 'Intent-Lock Rewriting & Human Collaboration',
      desc: 'Detected issues generate citation-backed Proof Cards. The Intent-Lock studio generates surgical corrections that fix only the violation while keeping creator voice and intent intact.',
      badge: 'Intent-Lock Fixing'
    },
    {
      num: '05',
      title: 'Pre-Publish Gate & Tamper-Evident Trust Receipt',
      desc: 'Critical blockers prevent unauthorized publication. Once resolved, reviewers recommend and designated Brand Managers approve. The system generates a cryptographically hashed, downloadable Trust Receipt.',
      badge: 'Proof of Approval'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      <div className="text-center space-y-4">
        <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
          The Governance Lifecycle
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          How TRUSTORA AI Works
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto">
          From brand setup to cryptographic proof of approval: a structured human-in-the-loop workflow designed for enterprise scale.
        </p>
      </div>

      <div className="space-y-8">
        {steps.map((s, idx) => (
          <div key={s.num} className="p-8 rounded-2xl bg-[#0E1629] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-card hover:border-slate-700 transition-all">
            <div className="flex items-start space-x-6">
              <span className="text-3xl font-black font-mono text-brand-400 flex-shrink-0">{s.num}</span>
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase font-bold text-teal-400">{s.badge}</span>
                <h3 className="text-lg font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">{s.desc}</p>
              </div>
            </div>
            <div className="flex-shrink-0 self-end md:self-center">
              <span className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-teal-400">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-2xl bg-gradient-to-r from-brand-900/30 to-teal-950/30 border border-slate-800 text-center space-y-4">
        <h3 className="text-lg font-bold text-white">Experience the full workflow in our live demo</h3>
        <p className="text-xs text-slate-400 max-w-xl mx-auto">
          We have pre-configured a sample campaign with intentional cross-channel collisions and proof cards so you can test every step immediately.
        </p>
        <div className="pt-2">
          <Link
            to="/register"
            className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-glow-teal inline-flex items-center space-x-1.5"
          >
            <span>Launch Live Interactive Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

    </div>
  );
}

