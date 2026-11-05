import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function PricingPage() {
  const { loadDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleLaunch = async (role) => {
    await loadDemoRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
          Commercial SaaS Pricing
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          Transparent, Predictable Plans
        </h1>
        <p className="text-slate-400 text-sm">
          Protect enterprise brand integrity with provable pre-publication verification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        
        {/* Creator */}
        <div className="p-8 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-5">
          <h3 className="text-lg font-bold text-white">Creator Studio</h3>
          <p className="text-xs text-slate-400">For boutique studios and agency copywriters.</p>
          <div className="text-3xl font-extrabold text-white font-mono">$49<span className="text-xs text-slate-400 font-normal">/mo</span></div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Up to 15 campaigns/month</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Intent-Lock Rewriting Studio</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Proof Cards & Citation citations</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Basic Marathi localization check</span></li>
          </ul>
          <button onClick={() => handleLaunch('Creator')} className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
            Test as Creator
          </button>
        </div>

        {/* Enterprise Pro */}
        <div className="p-8 rounded-2xl bg-gradient-to-b from-[#15234A] to-[#0B132B] border-2 border-teal-500/60 shadow-glow-teal space-y-5 relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-teal-500 text-slate-950 font-bold text-[10px] uppercase font-mono">
            Enterprise Choice
          </span>
          <h3 className="text-lg font-bold text-white">Enterprise Pro</h3>
          <p className="text-xs text-slate-300">For global marketing organizations and multi-channel teams.</p>
          <div className="text-3xl font-extrabold text-white font-mono">$299<span className="text-xs text-slate-400 font-normal">/mo</span></div>
          <ul className="space-y-2 text-xs text-slate-200">
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Unlimited campaigns and assets</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Fact Change Ripple Engine</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Cross-Channel Conflict Matrix</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Cryptographic Trust Receipts (PDF)</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Human Pre-Publish Approval Gate</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Privacy & AI Disclosure Logging</span></li>
          </ul>
          <button onClick={() => handleLaunch('Admin')} className="w-full py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-bold shadow-sm">
            Launch Enterprise Demo
          </button>
        </div>

        {/* Global Sovereign */}
        <div className="p-8 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-5">
          <h3 className="text-lg font-bold text-white">Global Sovereign</h3>
          <p className="text-xs text-slate-400">For multi-national enterprises with dedicated compliance SLAs.</p>
          <div className="text-3xl font-extrabold text-white font-mono">Custom</div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>On-premise vector store vault</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Custom Indic dialect models</span></li>
            <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-teal-400" /><span>Legal compliance SLA & Audit pack</span></li>
          </ul>
          <button onClick={() => handleLaunch('Approver')} className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
            Test as Approver
          </button>
        </div>

      </div>

    </div>
  );
}

