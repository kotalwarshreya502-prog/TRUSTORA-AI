import React, { useState } from 'react';
import { ShieldAlert, AlertCircle, Info, Check, X, FileText, ExternalLink, ChevronDown, ChevronUp, Sparkles, Building, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export const getSeverityBadge = (severity) => {
  switch (severity) {
    case 'Critical':
      return 'bg-[#FDF0EE] text-[#D9534F] border-[#F8CBC8]';
    case 'High':
      return 'bg-[#FFF7E8] text-[#E6A23C] border-[#FDE1B3]';
    case 'Medium':
      return 'bg-[#F0ECF8] text-[#7764B8] border-[#B8AED4]';
    default:
      return 'bg-[#F8F8FA] text-[#666666] border-[#E3E3E7]';
  }
};

export default function ProofCardItem({ card, onStatusUpdate }) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const handleUpdate = async (newStatus) => {
    try {
      setUpdating(true);
      // Use scanId__issueId format for the new API
      const cardId = card.scanId && card.issueId ? `${card.scanId}__${card.issueId}` : (card._id || card.issueId);
      const res = await api.patch(`/proof-cards/${cardId}/status`, {
        status: newStatus,
        humanResolutionNote: note,
      });
      if (res.data.success && onStatusUpdate) {
        onStatusUpdate(res.data.proofCard);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  // Derive display fields from ComplianceScan proof card structure
  const posterText = card.extractedPosterText || card.posterEvidence?.text || card.originalContent || '—';
  const websiteText = card.verifiedWebsiteInfo || card.websiteEvidence?.text || '—';
  const issueStatus = card.adminStatus || card.verificationStatus || 'Verified_Mismatch';
  const isOpen = !['Accepted', 'Dismissed', 'Approved_Correction', 'Rejected_Finding'].includes(issueStatus);

  return (
    <div className={`trustora-card p-5 space-y-4 border transition-all ${
      !isOpen
        ? 'bg-white opacity-80 border-[#C5E4C7]'
        : card.severity === 'Critical'
        ? 'border-l-4 border-l-[#D9534F]'
        : card.severity === 'High'
        ? 'border-l-4 border-l-[#E6A23C]'
        : 'border-l-4 border-l-[#7764B8]'
    }`}>
      
      {/* Header Bar */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getSeverityBadge(card.severity)}`}>
              {card.severity}
            </span>
            {card.issueId && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] font-mono">
                {card.issueId}
              </span>
            )}
            {card.relevantKbReference && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F8F8FA] text-[#666666] border border-[#E3E3E7] font-mono">
                {card.relevantKbReference}
              </span>
            )}
            {card.confidenceScore && (
              <span className="text-[10px] text-[#378748] font-mono font-semibold">
                {((card.confidenceScore || 0) * 100).toFixed(0)}% Confidence
              </span>
            )}
          </div>
          <h3 className="text-sm font-bold text-[#171717] pt-0.5">{card.title}</h3>
          {/* Company / Campaign meta */}
          {(card.companyName || card.campaignName) && (
            <div className="flex items-center space-x-3 text-[11px] text-[#666666]">
              {card.companyName && (
                <span className="flex items-center space-x-1">
                  <Building className="w-3 h-3" />
                  <span>{card.companyName}</span>
                </span>
              )}
              {card.campaignName && (
                <span className="truncate max-w-[200px]">{card.campaignName}</span>
              )}
              {card.scanId && (
                <Link
                  to={`/dashboard/scans/${card.scanId}`}
                  className="flex items-center space-x-1 text-[#7764B8] hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>View Scan</span>
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {isOpen ? (
            <span className="trustora-badge-error text-[10px] font-bold">
              Open Issue
            </span>
          ) : (
            <span className="trustora-badge-green text-[10px] font-bold flex items-center space-x-1">
              <Check className="w-3 h-3" />
              <span>{issueStatus.replace(/_/g, ' ')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Problem & Evidence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-[#FDF0EE]/50 border border-[#F8CBC8] space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D9534F] block">Poster Evidence (Flagged)</span>
          <p className="text-[#171717] font-mono text-[11px] bg-white p-2 rounded-lg border border-[#F8CBC8]">
            "{posterText}"
          </p>
          {card.posterEvidence?.location && (
            <p className="text-[#666666] text-[11px]">Location: {card.posterEvidence.location}</p>
          )}
        </div>

        <div className="p-3 rounded-xl bg-[#E1F0E2]/50 border border-[#C5E4C7] space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#378748] block">Website Source of Truth</span>
          <p className="text-[#171717] font-medium text-[11px]">
            {websiteText}
          </p>
          {card.websiteEvidence?.sourceUrl && (
            <div className="flex items-center space-x-1 text-[10px] text-[#666666]">
              <Globe className="w-3 h-3 text-[#378748]" />
              <a href={card.websiteEvidence.sourceUrl} target="_blank" rel="noreferrer" className="truncate max-w-[200px] hover:underline text-[#7764B8]">
                {card.websiteEvidence.sourceUrl}
              </a>
            </div>
          )}
          {card.suggestedCorrection && (
            <div className="mt-1 pt-1.5 border-t border-[#C5E4C7] text-[11px]">
              <span className="text-[#666666]">Suggested Correction: </span>
              <span className="text-[#378748] font-bold">{card.suggestedCorrection}</span>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Explanation Details */}
      {expanded && (
        <div className="pt-3 border-t border-[#E3E3E7] text-xs text-[#171717] space-y-2">
          {card.explanation && (
            <div>
              <strong className="text-[#666666]">Governance Rationale: </strong>
              <span>{card.explanation}</span>
            </div>
          )}
          {card.humanResolutionNote && (
            <div className="p-2 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7] text-[11px]">
              <span className="text-[#7764B8] font-semibold">Reviewer Resolution Note: </span>
              <span className="text-[#171717]">{card.humanResolutionNote}</span>
            </div>
          )}
          {card.adminComment && (
            <div className="p-2 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7] text-[11px]">
              <span className="text-[#7764B8] font-semibold">Admin Comment: </span>
              <span className="text-[#171717]">{card.adminComment}</span>
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="pt-3 border-t border-[#E3E3E7] flex items-center justify-between text-xs">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-semibold text-[#666666] hover:text-[#171717] flex items-center space-x-1"
        >
          <span>{expanded ? 'Hide Details' : 'View Full Evidence'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {isOpen && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleUpdate('Dismissed')}
              disabled={updating}
              className="px-3 py-1 text-xs rounded-lg border border-[#E3E3E7] text-[#666666] hover:text-[#171717] hover:bg-[#F8F8FA] transition-colors"
            >
              Dismiss
            </button>
            <button
              onClick={() => handleUpdate('Accepted')}
              disabled={updating}
              className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] border border-[#C5E4C7] transition-colors flex items-center space-x-1"
            >
              <Check className="w-3 h-3" />
              <span>Accept Correction</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
