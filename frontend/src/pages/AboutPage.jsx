import React from 'react';
import { ShieldCheck, Heart, Award, Code2, Users, Sparkles } from 'lucide-react';

export default function AboutPage() {
  const team = [
    {
      name: 'Shreya Kotalwar',
      role: 'Team Leader & Backend Architect',
      degree: 'B.Tech Information Technology',
      college: 'D Y Patil College of Engineering, Akurdi',
      focus: 'Auth, roles, workflow engine, versions and diff, tamper-evident audit log, Trust Receipt, integration',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
    },
    {
      name: 'Pooja Kankhar',
      role: 'AI Engineer & Indic NLP Lead',
      degree: 'B.Tech Information Technology',
      college: 'D Y Patil College of Engineering, Akurdi',
      focus: 'OCR, Brand Tests, RAG, LLM prompts, Marathi linguistic check, Intent-Lock Rewriting engine',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200'
    },
    {
      name: 'Dhanashri Dilip Bhakare',
      role: 'Frontend Architect, UX & QA',
      degree: 'B.Tech Information Technology',
      college: 'D Y Patil College of Engineering, Akurdi',
      focus: 'Design system, Proof Cards interface, Intent-Lock studio, logo and contrast checks, sample data, testing',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      
      <div className="text-center space-y-4">
        <span className="text-xs font-mono font-bold text-brand-400 uppercase tracking-widest px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20">
          Round 1 Submission | Problem Statement by Inkloom AI | We Code Coders
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          About TRUSTORA AI
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl mx-auto leading-relaxed">
          We built TRUSTORA AI on a fundamental conviction: <strong className="text-white">Human-Controlled Intelligence</strong>. In a world saturated with generative tools, enterprise credibility requires brand content you can prove before you publish.
        </p>
      </div>

      {/* Manifesto Box */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-700/80 text-center space-y-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-bold">Our Manifesto</span>
        <h2 className="text-2xl font-bold text-white font-mono">
          AI suggests. Humans decide. Systems execute.
        </h2>
        <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
          AI must never publish or approve automatically. Every claim is cross-checked against ONE approved source of truth, and proof of approval is cryptographically chained.
        </p>
      </div>

      {/* Team Section */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">The Engineering Team</h2>
          <p className="text-xs text-slate-400">Team TRUSTORA — D Y Patil College of Engineering, Akurdi</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((m) => (
            <div key={m.name} className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card text-center">
              <img src={m.avatar} alt={m.name} className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-brand-500/40 p-0.5" />
              <div>
                <h3 className="text-base font-bold text-white">{m.name}</h3>
                <p className="text-xs text-teal-400 font-semibold">{m.role}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{m.degree}</p>
                <p className="text-[9px] text-slate-500">{m.college}</p>
              </div>
              <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-300 text-left leading-relaxed">
                <strong className="text-slate-400 block text-[9px] uppercase font-mono mb-1">Responsibilities:</strong>
                {m.focus}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

