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
      if (res.data?.success && onActionTaken) {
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
    if (score >= 95) return 'text-[#378748] bg-[#E1F0E2] border-[#C5E4C7]';
    if (score >= 90) return 'text-[#7764B8] bg-[#F0ECF8] border-[#B8AED4]';
    return 'text-[#E6A23C] bg-[#FFF7E8] border-[#FDE1B3]';
  };

  return (
    <div className="trustora-card p-5 sm:p-6 space-y-4">
      {/* Header with Intent Preservation Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E3E3E7] gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <span>Intent-Lock Correction</span>
              <span className="text-[10px] font-normal text-[#666666]">| Voice Preservation</span>
            </h3>
            <p className="text-[11px] text-[#666666]">{item.changeRationale}</p>
          </div>
        </div>

        {/* Intent Preservation Badge */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <span className="text-xs text-[#666666] font-medium">Intent Preservation:</span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border font-mono flex items-center space-x-1 ${getPreservationColor(item.intentPreservationScore || 94)}`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{item.intentPreservationScore || 94}% Locked</span>
          </span>
        </div>
      </div>

      {/* Extracted Intent Attributes Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px]">
        <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[#666666] font-semibold flex items-center space-x-1 mb-0.5">
            <Target className="w-3 h-3 text-[#7764B8]" />
            <span>Marketing Goal</span>
          </span>
          <span className="text-[#171717] font-medium line-clamp-1">{item.intentAnalysis?.goal || 'Drive conversion'}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[#666666] font-semibold flex items-center space-x-1 mb-0.5">
            <Users className="w-3 h-3 text-[#7764B8]" />
            <span>Audience Target</span>
          </span>
          <span className="text-[#171717] font-medium line-clamp-1">{item.intentAnalysis?.audience || 'Enterprise buyers'}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[#666666] font-semibold flex items-center space-x-1 mb-0.5">
            <ArrowRight className="w-3 h-3 text-[#378748]" />
            <span>Call to Action</span>
          </span>
          <span className="text-[#171717] font-medium line-clamp-1">{item.intentAnalysis?.callToAction || 'Shop Now'}</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[#666666] font-semibold flex items-center space-x-1 mb-0.5">
            <Volume2 className="w-3 h-3 text-[#7764B8]" />
            <span>Brand Tone</span>
          </span>
          <span className="text-[#171717] font-medium line-clamp-1">{item.intentAnalysis?.brandTone || 'Authoritative'}</span>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix - Stacks on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Original Content */}
        <div className="p-4 rounded-xl bg-[#FDF0EE]/60 border border-[#F8CBC8] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#D9534F]">Original Copy (Creator Intent)</span>
            <span className="text-[10px] text-[#D9534F] bg-white px-2 py-0.5 rounded border border-[#F8CBC8]">Flagged</span>
          </div>
          <p className="text-[#171717] text-xs leading-relaxed font-sans bg-white p-3 rounded-lg border border-[#F8CBC8]">
            "{item.originalContent}"
          </p>
        </div>

        {/* Suggested Correction (Intent-Locked) */}
        <div className="p-4 rounded-xl bg-[#E1F0E2]/60 border border-[#C5E4C7] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#378748]">Suggested Intent-Locked Copy</span>
            <span className="text-[10px] text-[#378748] bg-white px-2 py-0.5 rounded border border-[#C5E4C7]">Verified Fact</span>
          </div>

          {isEditing ? (
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              rows={4}
              className="w-full text-xs p-3 rounded-lg bg-white border border-[#7764B8] text-[#171717] focus:outline-none"
            />
          ) : (
            <p className="text-[#171717] text-xs leading-relaxed font-sans bg-white p-3 rounded-lg border border-[#C5E4C7]">
              "{item.suggestedCorrection}"
            </p>
          )}
        </div>
      </div>

      {/* Interactive Human Actions: Accept, Edit Manually, Dismiss */}
      <div className="pt-3 border-t border-[#E3E3E7] flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#666666]">
          {item.status !== 'Pending' ? (
            <span className="text-[#378748] font-semibold">Status: Action '{item.status}' applied by {item.actionTakenBy || 'Manager'}</span>
          ) : (
            <span>Rule: AI never auto-publishes. Choose an action to apply this correction.</span>
          )}
        </div>

        {item.status === 'Pending' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleAction('Dismiss')}
              disabled={submitting}
              className="px-3 py-1.5 text-xs rounded-xl bg-white hover:bg-[#F8F8FA] text-[#666666] border border-[#E3E3E7] transition-colors"
            >
              Dismiss
            </button>

            {isEditing ? (
              <button
                onClick={() => handleAction('Manual_Edit')}
                disabled={submitting}
                className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white transition-colors"
              >
                Save & Apply Manual Edit
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white hover:bg-[#F8F8FA] text-[#171717] border border-[#E3E3E7] transition-colors flex items-center space-x-1"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#7764B8]" />
                <span>Edit Manually</span>
              </button>
            )}

            <button
              onClick={() => handleAction('Accept')}
              disabled={submitting}
              className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-[#378748] hover:bg-[#2e6f3b] text-white shadow-subtle transition-all flex items-center space-x-1.5"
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
