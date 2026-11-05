import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Phone, MapPin } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      
      <div className="text-center space-y-4">
        <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
          Get in Touch
        </span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          Contact TRUSTORA AI
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Interested in bringing pre-publication brand governance to your organization? Speak with our team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Contact info */}
        <div className="space-y-4 text-xs text-slate-300">
          <div className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-2">
            <Mail className="w-4 h-4 text-brand-400" />
            <h4 className="font-bold text-white">General Inquiries</h4>
            <p className="text-slate-400">team@trustora.ai</p>
            <p className="text-slate-400">support@trustora.ai</p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-2">
            <MapPin className="w-4 h-4 text-teal-400" />
            <h4 className="font-bold text-white">Engineering Base</h4>
            <p className="text-slate-400">D Y Patil College of Engineering</p>
            <p className="text-slate-400">Akurdi, Pune, MH, India</p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-2">
            <MessageSquare className="w-4 h-4 text-purple-400" />
            <h4 className="font-bold text-white">Evaluation Support</h4>
            <p className="text-slate-400">Round 1 Inkloom AI Problem Statement</p>
            <p className="text-teal-400 font-mono">Status: Production Complete</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2 p-8 rounded-2xl bg-[#0E1629] border border-slate-800">
          {submitted ? (
            <div className="text-center py-12 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-teal-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Message Dispatched!</h3>
              <p className="text-xs text-slate-400">Thank you for contacting TRUSTORA. Our governance team will connect with you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                    placeholder="e.g. Shreya Kotalwar"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Work Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Organization / Company</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                  placeholder="e.g. TechNova Global"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                  placeholder="How can TRUSTORA AI help your brand governance?"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-glow-teal flex items-center justify-center space-x-1.5 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Transmit Message</span>
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
}

