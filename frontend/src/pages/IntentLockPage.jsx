import React, { useState, useEffect } from 'react';
import { Sparkles, Search, Filter, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Header from '../components/Header';
import IntentLockDiff from '../components/IntentLockDiff';
import api from '../api/client';

export default function IntentLockPage() {
  const [intentLocks, setIntentLocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    fetchIntentLocks();
  }, [selectedStatus]);

  const fetchIntentLocks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedStatus) params.status = selectedStatus;

      const res = await api.get('/intent-lock', { params });
      if (res.data?.success) {
        setIntentLocks(res.data.intentLocks || []);
      }
    } catch (err) {
      console.warn('Intent-lock fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Intent-Lock Rewriting Studio" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-2">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-[#7764B8]" />
            <h2 className="text-xl font-bold text-[#171717]">Intent-Lock Rewriting Studio</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] font-bold">
              Preserve Creator Voice
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Generic AI rewrites wipe out the creator's punchy headline and persuasive hook. Intent-Lock extracts marketing goals, target audience, and call-to-action first—then surgically swaps ONLY the non-compliant facts or banned words, calculating a verified Intent Preservation Score.
          </p>
        </div>

        {/* Filter bar - with horizontal overflow scroll on small screens */}
        <div className="flex items-center space-x-2 text-xs overflow-x-auto pb-1 max-w-full">
          {['', 'Pending', 'Accepted', 'Edited', 'Dismissed'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all text-xs ${
                selectedStatus === st
                  ? 'bg-[#7764B8] text-white shadow-xs'
                  : 'bg-white text-[#666666] hover:text-[#171717] border border-[#E3E3E7]'
              }`}
            >
              {st ? `${st} Suggestions` : 'All Suggestions'}
            </button>
          ))}
        </div>

        {/* List of Intent Lock items */}
        <div className="space-y-6">
          {intentLocks.length === 0 ? (
            <div className="p-12 text-center text-[#666666] bg-white rounded-2xl border border-[#E3E3E7] shadow-card text-xs">
              No Intent-Lock suggestions found. Run a Compliance Scan on a campaign to populate suggestions.
            </div>
          ) : (
            intentLocks.map((item) => (
              <IntentLockDiff
                key={item._id}
                item={item}
                onActionTaken={() => fetchIntentLocks()}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
