import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Lock, Eye, Save, Sparkles, Terminal } from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [aiUsageLogs, setAiUsageLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/settings');
      if (res.data.success) {
        setSettings(res.data.settings);
        setAiUsageLogs(res.data.aiUsageLogs);
      }
    } catch (err) {
      console.warn('Settings fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put('/settings', settings);
      if (res.data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex-1 pb-16">
        <Header title="Settings & Privacy" />
        <div className="p-12 text-center text-slate-400">Loading enterprise governance settings...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 pb-16">
      <Header title="Settings & AI Disclosure" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-8">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-2 shadow-card">
          <div className="flex items-center space-x-2">
            <Lock className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-bold text-white">Privacy Controls & AI Disclosure Ledger</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Zero Raw Data Exposure
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Configure automated sanitization rules before campaign copy is evaluated by computational NLP or LLM providers. Every computational interaction is permanently recorded in the AI Disclosure Ledger.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Privacy Masking Rules */}
          <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">Automated Privacy Sanitization Rules</h3>
                <p className="text-[11px] text-slate-400">Masks confidential credentials and customer PII before computational processing.</p>
              </div>
              <span className="text-xs text-teal-400 font-mono">4 Rules Active</span>
            </div>

            <div className="space-y-2.5 text-xs">
              {settings.maskingRules?.map((rule, idx) => (
                <div key={rule.name} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">{rule.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Replacement Token: {rule.replacement}</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) => {
                        const updated = [...settings.maskingRules];
                        updated[idx].enabled = e.target.checked;
                        setSettings({ ...settings, maskingRules: updated });
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* AI Model Configuration */}
          <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span>AI Provider Configuration</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Active AI Provider</label>
                <select
                  value={settings.aiProviderConfig?.activeProvider || 'Local Heuristics'}
                  onChange={(e) => setSettings({
                    ...settings,
                    aiProviderConfig: { ...settings.aiProviderConfig, activeProvider: e.target.value }
                  })}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="Local Heuristics">Deterministic Rules & Local NLP (Air-Gapped)</option>
                  <option value="Gemini">Google Gemini 1.5 Pro</option>
                  <option value="OpenAI">OpenAI GPT-4o</option>
                  <option value="Anthropic">Anthropic Claude 3.5 Sonnet</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Deterministic Model Name</label>
                <input
                  type="text"
                  value={settings.aiProviderConfig?.modelName || 'TRUSTORA-MultiEngine-v3.2'}
                  onChange={(e) => setSettings({
                    ...settings,
                    aiProviderConfig: { ...settings.aiProviderConfig, modelName: e.target.value }
                  })}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              {saveSuccess && <span className="text-xs text-teal-400 font-semibold">Settings Saved Successfully!</span>}
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-glow-brand flex items-center space-x-1.5 ml-auto"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </div>

        </form>

        {/* AI Disclosure Ledger */}
        <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-4 shadow-card">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-teal-400" />
                <span>AI Usage & Disclosure Audit Trail</span>
              </h3>
              <p className="text-[11px] text-slate-400">Transparent record of model execution, prompt hashes, and sanitization metrics.</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400">{aiUsageLogs.length} events logged</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-900/40">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Provider / Model</th>
                  <th className="py-2.5 px-3">Sanitized Entities</th>
                  <th className="py-2.5 px-3">Execution Latency</th>
                  <th className="py-2.5 px-3">Prompt Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {aiUsageLogs.slice(0, 8).map(log => (
                  <tr key={log._id} className="hover:bg-slate-800/20">
                    <td className="py-2.5 px-3 text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                    <td className="py-2.5 px-3 text-white">{log.model}</td>
                    <td className="py-2.5 px-3 text-teal-400 font-bold">{log.maskedItemsCount} masked</td>
                    <td className="py-2.5 px-3 text-slate-300">{log.executionTimeMs}ms</td>
                    <td className="py-2.5 px-3 text-slate-500 truncate max-w-[120px]">{log.promptHash?.slice(0, 16)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}

