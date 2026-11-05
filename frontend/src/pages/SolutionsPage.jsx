import React from 'react';
import { ShieldCheck, Building2, Palette, Scale, Globe2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SolutionsPage() {
  const personas = [
    {
      title: 'For Enterprise Brand & Marketing Leads',
      desc: 'Regain full control over what goes live across dozens of agencies, internal squads, and regional partners. Prove who signed off on every release.',
      benefits: ['Pre-publish cross-channel conflict matrix', 'Automated Fact Change Ripple alerts', 'Real-time compliance scorecards'],
      icon: Building2,
    },
    {
      title: 'For Creative Agencies & Freelancers',
      desc: 'Deliver client-ready campaigns with complete certainty. Eliminate painful review cycles and endless subjective feedback.',
      benefits: ['Instant feedback against approved Claim Passports', 'Intent-Lock rewrites that protect your creative vision', 'Fast turnarounds and provable compliance'],
      icon: Palette,
    },
    {
      title: 'For Legal & Regulatory Compliance Teams',
      desc: 'Protect enterprise balance sheets from misleading advertising lawsuits, consumer protection violations, and unverified product claims.',
      benefits: ['Deterministic rules for prices, dates, and guarantees', 'Tamper-evident cryptographically signed Trust Receipts', 'Full immutable audit trail with SHA-256 hashes'],
      icon: Scale,
    },
    {
      title: 'For Multilingual & Indic Regional Expansion',
      desc: 'Expand fearlessly across regional languages (like Marathi and Hindi) without risking price disparity or culturally clumsy messaging.',
      benefits: ['Devanagari numeral and translation accuracy checks', 'Regional promotion parity enforcement', 'Cultural nuance and tone verification'],
      icon: Globe2,
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono font-bold text-brand-400 uppercase tracking-widest px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20">
          Tailored Use Cases
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          Purpose-Built for Modern Brand Teams
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Whether you are managing hundreds of global campaigns or producing high-speed creative assets, TRUSTORA provides the pre-publication guardrails you need.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {personas.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="p-8 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-5 shadow-card hover:border-slate-700 transition-all">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-brand-500/15 text-brand-400 border border-brand-500/30">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">{p.title}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-teal-400 block mb-2">Key Capabilities:</span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

