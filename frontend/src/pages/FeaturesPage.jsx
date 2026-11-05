import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Layers,
  FileCheck2,
  Lock,
  RefreshCw,
  Eye,
  CheckCircle2,
  Fingerprint,
  Languages,
  Zap,
  Sliders
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FeaturesPage() {
  const features = [
    {
      category: 'Approved Knowledge Base',
      title: 'Claim Passports with Version Lifecycle',
      description: 'Centralize brand guidelines, product specs, approved marketing claims, and pricing sheets. Every fact is assigned an immutable Claim Passport ID with owner, citation, and expiration date.',
      icon: ShieldCheck,
      color: 'text-brand-400 bg-brand-500/10 border-brand-500/30'
    },
    {
      category: 'Signature Innovation #1',
      title: 'Fact Change Ripple Engine',
      description: 'When an approved price or specification changes in your Knowledge Base, the Ripple engine identifies every campaign asset across channels referencing the old fact and triggers a re-review alert.',
      icon: RefreshCw,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    },
    {
      category: 'Multi-Format Campaign Upload',
      title: 'Drag-and-Drop Multi-Asset Ingestion',
      description: 'Support for Text, PNG, JPG, JPEG, PDF, and DOCX files. Automatically runs OCR and visual contrast evaluation across all creative deliverables.',
      icon: Layers,
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/30'
    },
    {
      category: 'Deep Anomaly Detection',
      title: '15 Multi-Layer Brand Tests',
      description: 'Detect wrong prices, outdated offers, unapproved claims, forbidden words, tone inconsistencies, logo clearance, WCAG contrast failures, missing alt text, and broken regional translations.',
      icon: Eye,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30'
    },
    {
      category: 'Cross-Channel Matrix',
      title: 'Simultaneous Multi-Channel Conflict Check',
      description: 'Detects cross-channel dissonance before launch (e.g. Instagram offering 20% OFF while Web offers 40% and Marathi Ad offers 50%). Eliminates customer loss.',
      icon: Sliders,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    },
    {
      category: 'Regional Localization',
      title: 'Indic & Marathi Linguistic Verification',
      description: 'Analyzes Devanagari script, Marathi numeral discounts (५०% vs 20%), terminology transliteration, and regional marketing nuances.',
      icon: Languages,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30'
    },
    {
      category: 'Signature Innovation #2',
      title: 'Intent-Lock Rewriting Studio',
      description: 'Extracts creator goal, audience, CTA, and tone. Surgically corrects violations while locking creator intent with a 0-100% Intent Preservation Score.',
      icon: Sparkles,
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/30'
    },
    {
      category: 'Signature Innovation #3',
      title: 'Cryptographic Trust Receipts',
      description: 'Downloadable tamper-evident proof certificate with TruthDNA SHA-256 content hashing, parent hash chaining, and public ledger verification.',
      icon: Fingerprint,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    },
    {
      category: 'Pre-Publish Governance',
      title: 'Human-Controlled Approval Gate',
      description: 'AI NEVER auto-publishes. Critical issues strictly block the Pre-Publish Gate. Peer reviewers recommend and authorized Brand Managers sign off.',
      icon: Lock,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
          Complete Feature Capability
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          Enterprise Brand Governance, Solved.
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Explore the tools and signature innovations that ensure your brand delivers one consistent truth across every marketing channel and language.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 hover:border-slate-700 transition-all space-y-4 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">{f.category}</span>
                <div className={`p-2 rounded-lg border ${f.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-base font-bold text-white">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.description}</p>
            </div>
          );
        })}
      </div>

      <div className="text-center pt-8">
        <Link
          to="/register"
          className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm shadow-glow-brand"
        >
          Start 14-Day Free Trial
        </Link>
      </div>

    </div>
  );
}

