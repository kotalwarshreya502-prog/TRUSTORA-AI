import React, { useState } from 'react';
import { Sparkles, Check, Edit3, X, ArrowRight, ShieldCheck, Target, Users, Volume2 } from 'lucide-react';
import api from '../api/client';

export default function IntentLockDiff({ item, onActionTaken }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(item.suggestedCorrection);
  const [submitting, setSubmitting] = useState(false);

  const handleAction = async (action) => {
    try {
      setSubmitting(true);
      const res = await api.post(`/intent-lock/${item._id}/action`, {
        action,
        editedText: isEditing ? editedText : undefined,
      });
      if (res.data.success && onActionTaken) {
        onActionTaken(res.data.intentLock);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
      setIsEditing(false);
    }
  };

  const getPreservationColor = (score) => {
    if (score >= 95) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 90) return 'text-teal-400 bg-teal-500/10 border-teal-500/30';
    return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0E1629] p-6 shadow-card hover:border-slate-700 transition-all">
      
      {/* Header with Intent Preservation Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-brand-500/20 text-brand-400 border border-brand-500/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>Intent-Lock Correction</span>
              <span className="text-[10px] font-normal text-slate-400">| Signature Innovation #2</span>
            </h3>
            <p className="text-[11px] text-slate-400">{item.changeRationale}</p>
          </div>
        </div>

        {/* Intent Preservation Badge */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-medium">Intent Preservation:</span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border font-mono flex items-center space-x-1 ${getPreservationColor(item.intentPreservationScore)}`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{item.intentPreservationScore}% Locked</span>
          </span>
        </div>
      </div>

      {/* Extracted Intent Attributes Grid */}
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px]">
        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
          <span className="text-slate-400 font-semibold flex items-center space-x-1 mb-0.5">
            <Target className="w-3 h-3 text-brand-400" />
            <span>Marketing Goal</span>
          </span>
          <span className="text-slate-200 line-clamp-1">{item.intentAnalysis?.goal || 'Drive conversion'}</span>
        </div>
        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
          <span className="text-slate-400 font-semibold flex items-center space-x-1 mb-0.5">
            <Users className="w-3 h-3 text-teal-400" />
            <span>Audience Target</span>
          </span>
          <span className="text-slate-200 line-clamp-1">{item.intentAnalysis?.audience || 'Enterprise buyers'}</span>
        </div>
        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
          <span className="text-slate-400 font-semibold flex items-center space-x-1 mb-0.5">
            <ArrowRight className="w-3 h-3 text-emerald-400" />
            <span>Call to Action</span>
          </span>
          <span className="text-slate-200 line-clamp-1">{item.intentAnalysis?.callToAction || 'Shop Now'}</span>
        </div>
        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
          <span className="text-slate-400 font-semibold flex items-center space-x-1 mb-0.5">
            <Volume2 className="w-3 h-3 text-purple-400" />
            <span>Brand Tone</span>
          </span>
          <span className="text-slate-200 line-clamp-1">{item.intentAnalysis?.brandTone || 'Authoritative'}</span>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        
        {/* Original Content */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-rose-900/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Original Copy (Creator Intent)</span>
            <span className="text-[10px] text-rose-400/80 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">Flagged Elements</span>
          </div>
          <p className="text-slate-200 text-xs leading-relaxed font-sans bg-slate-900/90 p-3 rounded-lg border border-slate-800">
            {item.originalContent}
          </p>
        </div>

        {/* Suggested Correction (Intent-Locked) */}
        <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">Suggested Intent-Locked Copy</span>
            <span className="text-[10px] text-teal-300 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">Surgically Verified</span>
          </div>

          {isEditing ? (
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              rows={4}
              className="w-full text-xs p-3 rounded-lg bg-slate-900 border border-teal-400 text-white focus:outline-none"
            />
          ) : (
            <p className="text-teal-100 text-xs leading-relaxed font-sans bg-slate-900/90 p-3 rounded-lg border border-teal-500/40">
              {item.suggestedCorrection}
            </p>
          )}
        </div>

      </div>

      {/* Interactive Human Actions: Accept, Edit Manually, Dismiss */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          {item.status !== 'Pending' ? (
            <span className="text-teal-400 font-semibold">Status: Action '{item.status}' applied by {item.actionTakenBy}</span>
          ) : (
            <span>Rule: AI never auto-publishes. Choose an action to apply this correction.</span>
          )}
        </div>

        {item.status === 'Pending' && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleAction('Dismiss')}
              disabled={submitting}
              className="px-3 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              Dismiss
            </button>

            {isEditing ? (
              <button
                onClick={() => handleAction('Manual_Edit')}
                disabled={submitting}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
              >
                Save & Apply Manual Edit
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center space-x-1"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                <span>Edit Manually</span>
              </button>
            )}

            <button
              onClick={() => handleAction('Accept')}
              disabled={submitting}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold shadow-glow-teal transition-all flex items-center space-x-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Accept Suggestion</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

