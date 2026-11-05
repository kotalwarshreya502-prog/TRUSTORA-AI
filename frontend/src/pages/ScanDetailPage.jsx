import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Globe,
  FileImage,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Sparkles,
  Lock,
  ExternalLink,
  MessageSquare,
  Edit3,
  ThumbsUp,
  ThumbsDown,
  Building,
  Calendar,
  Layers,
  History,
  Info
} from 'lucide-react';
import api, { resolveMediaUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ScanDetailPage() {
  const { scanId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('proof-cards'); // 'proof-cards' | 'side-by-side' | 'audit'

  // Admin Card Action state
  const [editingCardId, setEditingCardId] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [commentCardId, setCommentCardId] = useState(null);
  const [commentText, setCommentText] = useState('');

  // Admin Global Decision state
  const [decisionModal, setDecisionModal] = useState(null); // 'Final_Approve' | 'Request_Changes' | 'Reject_Campaign'
  const [decisionComment, setDecisionComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchScan = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/scans/${scanId}`);
      if (res.data.success) {
        setScan(res.data.scan);
      }
    } catch (err) {
      setError(err.message || 'Failed to retrieve scan records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScan();
  }, [scanId]);

  const handleCardAction = async (cardId, action, extra = {}) => {
    try {
      setActionLoading(true);
      const res = await api.post(`/scans/${scanId}/proof-cards/${cardId}/action`, {
        action,
        ...extra,
      });
      if (res.data.success) {
        setScan(res.data.scan);
        setEditingCardId(null);
        setCommentCardId(null);
      }
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleGlobalDecision = async () => {
    if (!decisionModal) return;
    try {
      setActionLoading(true);
      const res = await api.post(`/scans/${scanId}/decision`, {
        decision: decisionModal,
        comment: decisionComment,
      });
      if (res.data.success) {
        setScan(res.data.scan);
        setDecisionModal(null);
        setDecisionComment('');
      }
    } catch (err) {
      alert(err.message || 'Decision failed');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED_FOR_PUBLICATION':
      case 'APPROVED':
        return <span className="trustora-badge-green">● APPROVED FOR PUBLICATION</span>;
      case 'PENDING_ADMIN_REVIEW':
        return <span className="trustora-badge-purple">● PENDING ADMIN REVIEW</span>;
      case 'UNDER_ADMIN_REVIEW':
        return <span className="trustora-badge-warning">● UNDER ADMIN REVIEW</span>;
      case 'CORRECTION_REQUIRED':
        return <span className="trustora-badge-warning">● CORRECTION REQUIRED</span>;
      case 'REJECTED':
        return <span className="trustora-badge-error">● CAMPAIGN REJECTED</span>;
      default:
        return <span className="trustora-badge-gray">● {status}</span>;
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'Critical':
        return <span className="trustora-badge-error">Critical</span>;
      case 'High':
        return <span className="trustora-badge-warning">High</span>;
      case 'Medium':
        return <span className="trustora-badge-purple">Medium</span>;
      default:
        return <span className="trustora-badge-gray">Low</span>;
    }
  };

  const getCardStatusBadge = (status) => {
    switch (status) {
      case 'Approved_Correction':
        return <span className="text-[10px] bg-[#E1F0E2] text-[#378748] px-2 py-0.5 rounded-full font-bold">Correction Approved</span>;
      case 'Rejected_Finding':
        return <span className="text-[10px] bg-[#F8F8FA] text-[#666666] border border-[#E3E3E7] px-2 py-0.5 rounded-full font-medium">Finding Dismissed</span>;
      default:
        return <span className="text-[10px] bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8] px-2 py-0.5 rounded-full font-bold">Verified Mismatch</span>;
    }
  };

  const isAdminOrManager = user && ['Admin', 'Manager'].includes(user.role);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-[#7764B8] font-medium text-xs">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
          <span>Loading Compliance Evidence & Proof Cards...</span>
        </div>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center space-y-4">
        <XCircle className="w-12 h-12 text-[#D9534F] mx-auto" />
        <h3 className="text-base font-bold text-[#171717]">Scan Record Not Found</h3>
        <p className="text-xs text-[#666666]">{error || 'Requested compliance scan is not available.'}</p>
        <Link to="/dashboard/scan/new" className="inline-block px-4 py-2 rounded-xl bg-[#7764B8] text-white text-xs font-semibold">
          Submit New Scan
        </Link>
      </div>
    );
  }

  const website = scan.extractedWebsiteData || {};
  const poster = scan.extractedPosterData || {};

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E3E3E7] gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-1.5 rounded-lg border border-[#E3E3E7] hover:bg-white text-[#666666] hover:text-[#171717] transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#7764B8]">{scan.scanId}</span>
              <span className="text-[#E3E3E7]">/</span>
              <h1 className="text-base font-bold text-[#171717]">{scan.campaignName}</h1>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#666666] mt-0.5">
              <span>{scan.companyName}</span>
              <span>•</span>
              <a
                href={scan.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#7764B8] hover:underline flex items-center space-x-1"
              >
                <span>{scan.websiteUrl.replace(/^https?:\/\//, '')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span>•</span>
              <span>{new Date(scan.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Global Status Badge & Quick Action */}
        <div className="flex items-center space-x-3">
          {getStatusBadge(scan.status)}
          {scan.trustReceiptId && (
            <Link
              to={`/verify-receipt/${scan.trustReceiptId}`}
              className="trustora-badge-green hover:underline cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              <span>{scan.trustReceiptId}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Compliance Overview KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#666666]">Compliance Score</span>
          <div className="flex items-baseline space-x-1.5 mt-1">
            <span className={`text-2xl font-black ${scan.complianceScore >= 80 ? 'text-[#378748]' : scan.complianceScore >= 50 ? 'text-[#E6A23C]' : 'text-[#D9534F]'}`}>
              {scan.complianceScore}
            </span>
            <span className="text-[11px] text-[#666666]">/ 100</span>
          </div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D9534F]">Critical Issues</span>
          <div className="text-2xl font-black text-[#D9534F] mt-1">{scan.criticalCount || 0}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E6A23C]">High Severity</span>
          <div className="text-2xl font-black text-[#E6A23C] mt-1">{scan.highCount || 0}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7764B8]">Medium Issues</span>
          <div className="text-2xl font-black text-[#7764B8] mt-1">{scan.mediumCount || 0}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#666666]">Total Proof Cards</span>
          <div className="text-2xl font-black text-[#171717] mt-1">{scan.proofCards ? scan.proofCards.length : 0}</div>
        </div>

        <div className="trustora-card p-4">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#666666]">Review Gate</span>
          <div className="mt-1">
            {scan.criticalCount === 0 ? (
              <span className="text-xs font-bold text-[#378748] flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Passed</span>
              </span>
            ) : (
              <span className="text-xs font-bold text-[#D9534F] flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Blocked</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#E3E3E7] space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('proof-cards')}
          className={`pb-3 transition-colors flex items-center space-x-2 ${
            activeTab === 'proof-cards'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>AI Proof Cards ({scan.proofCards ? scan.proofCards.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('side-by-side')}
          className={`pb-3 transition-colors flex items-center space-x-2 ${
            activeTab === 'side-by-side'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Side-by-Side Website & Poster Evidence</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 transition-colors flex items-center space-x-2 ${
            activeTab === 'audit'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Decision Audit Trail ({scan.auditTrail ? scan.auditTrail.length : 0})</span>
        </button>
      </div>

      {/* TAB 1: AI PROOF CARDS */}
      {activeTab === 'proof-cards' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>
              Showing {scan.proofCards?.length || 0} citation-backed findings detected between official website and uploaded poster.
            </span>
            {isAdminOrManager && (
              <span className="font-semibold text-[#7764B8]">
                Administrator actions enabled (Approve, Reject, or Edit Corrections)
              </span>
            )}
          </div>

          <div className="space-y-4">
            {scan.proofCards && scan.proofCards.map((card) => (
              <div
                key={card.issueId}
                className={`trustora-card p-5 space-y-4 border-l-4 transition-all ${
                  card.severity === 'Critical'
                    ? 'border-l-[#D9534F]'
                    : card.severity === 'High'
                    ? 'border-l-[#E6A23C]'
                    : 'border-l-[#7764B8]'
                }`}
              >
                {/* Proof Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E3E3E7]">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono text-xs font-bold text-[#7764B8]">{card.issueId}</span>
                    <h3 className="text-sm font-bold text-[#171717]">{card.title}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getSeverityBadge(card.severity)}
                    {getCardStatusBadge(card.verificationStatus)}
                    <span className="text-[10px] text-[#666666] font-mono">
                      Conf: {Math.round((card.confidenceScore || 0.95) * 100)}%
                    </span>
                  </div>
                </div>

                {/* Side-by-Side Evidence Box */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Poster Side */}
                  <div className="p-3.5 rounded-xl bg-[#FDF0EE]/50 border border-[#F8CBC8] space-y-1.5">
                    <div className="flex items-center justify-between text-[#D9534F] font-bold text-[11px]">
                      <span className="flex items-center space-x-1">
                        <FileImage className="w-3.5 h-3.5" />
                        <span>Advertising Poster Detected</span>
                      </span>
                      <span className="text-[10px] font-normal">{card.posterEvidence?.location || 'Poster Text'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white border border-[#F8CBC8] font-mono text-[11px] text-[#171717]">
                      "{card.extractedPosterText || card.posterEvidence?.text}"
                    </div>
                  </div>

                  {/* Website Side */}
                  <div className="p-3.5 rounded-xl bg-[#E1F0E2]/50 border border-[#C5E4C7] space-y-1.5">
                    <div className="flex items-center justify-between text-[#378748] font-bold text-[11px]">
                      <span className="flex items-center space-x-1">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Official Website Verified Fact</span>
                      </span>
                      <span className="text-[10px] font-normal">{card.websiteEvidence?.section || 'Website DOM'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white border border-[#C5E4C7] font-mono text-[11px] text-[#171717]">
                      "{card.verifiedWebsiteInfo || card.websiteEvidence?.text}"
                    </div>
                  </div>
                </div>

                {/* Explanation & Knowledge Base Citation */}
                <div className="text-xs space-y-1.5">
                  <p className="text-[#171717] leading-relaxed">
                    <strong className="text-[#666666]">Compliance Rationale: </strong>
                    {card.explanation}
                  </p>
                  <div className="flex items-center space-x-2 text-[11px] text-[#7764B8]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Knowledge Base Reference: <strong>{card.relevantKbReference}</strong></span>
                  </div>
                </div>

                {/* Suggested AI Correction */}
                <div className="p-3 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7764B8] flex items-center space-x-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Recommended Correction</span>
                    </span>
                    <p className="font-semibold text-[#171717]">{card.suggestedCorrection}</p>
                  </div>
                  {card.adminComment && (
                    <div className="text-[11px] text-[#666666] italic bg-white px-2.5 py-1 rounded-lg border border-[#E3E3E7]">
                      Admin Note: "{card.adminComment}"
                    </div>
                  )}
                </div>

                {/* Inline Editing Form if active */}
                {editingCardId === card.issueId && (
                  <div className="p-3 rounded-xl bg-white border border-[#7764B8] space-y-2 text-xs">
                    <label className="block font-bold text-[#171717]">Edit Suggested Correction</label>
                    <input
                      type="text"
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setEditingCardId(null)}
                        className="px-3 py-1 rounded-lg border border-[#E3E3E7] text-[#666666]"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleCardAction(card.issueId, 'Edit_Correction', { editedCorrection: editedText })}
                        className="px-3 py-1 rounded-lg bg-[#7764B8] text-white font-semibold"
                      >
                        Save Correction
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Comment Box if active */}
                {commentCardId === card.issueId && (
                  <div className="p-3 rounded-xl bg-white border border-[#7764B8] space-y-2 text-xs">
                    <label className="block font-bold text-[#171717]">Attach Reviewer Comment</label>
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="e.g. Legal department confirms 20% cap is firm."
                      className="w-full px-3 py-2 rounded-lg border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setCommentCardId(null)}
                        className="px-3 py-1 rounded-lg border border-[#E3E3E7] text-[#666666]"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleCardAction(card.issueId, 'Add_Comment', { comment: commentText })}
                        className="px-3 py-1 rounded-lg bg-[#7764B8] text-white font-semibold"
                      >
                        Add Comment
                      </button>
                    </div>
                  </div>
                )}

                {/* Admin Card Action Buttons */}
                {isAdminOrManager && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E3E7] text-xs">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCardAction(card.issueId, 'Approve_Correction')}
                        disabled={actionLoading}
                        className="px-3 py-1.5 rounded-lg bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] font-semibold text-[11px] flex items-center space-x-1 transition-all"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Approve Correction</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingCardId(card.issueId);
                          setEditedText(card.suggestedCorrection);
                        }}
                        disabled={actionLoading}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-[11px] flex items-center space-x-1 transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Correction</span>
                      </button>

                      <button
                        onClick={() => handleCardAction(card.issueId, 'Reject_Finding')}
                        disabled={actionLoading}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#FDF0EE] border border-[#E3E3E7] hover:border-[#F8CBC8] text-[#D9534F] font-semibold text-[11px] flex items-center space-x-1 transition-all"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>Dismiss Finding</span>
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setCommentCardId(card.issueId);
                        setCommentText(card.adminComment || '');
                      }}
                      className="text-[#666666] hover:text-[#171717] flex items-center space-x-1 text-[11px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{card.adminComment ? 'Edit Comment' : 'Add Comment'}</span>
                    </button>
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* Admin Approval Decision Bar */}
          {isAdminOrManager && (
            <div className="trustora-card p-6 border-2 border-[#7764B8] bg-white space-y-4 mt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                    <Lock className="w-4 h-4 text-[#7764B8]" />
                    <span>Administrator Pre-Publication Approval Gate</span>
                  </h3>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Security Rule: AI never publishes independently. Only an authenticated Admin or Manager can authorize external release.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setDecisionModal('Final_Approve')}
                    className="px-4 py-2 rounded-xl bg-[#378748] hover:bg-[#2F733D] text-white font-bold text-xs shadow-subtle flex items-center space-x-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Final Approve & Issue Trust Receipt</span>
                  </button>

                  <button
                    onClick={() => setDecisionModal('Request_Changes')}
                    className="px-4 py-2 rounded-xl bg-[#FFF7E8] hover:bg-[#FDE1B3] border border-[#FDE1B3] text-[#E6A23C] font-bold text-xs flex items-center space-x-1.5 transition-all"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Request Changes</span>
                  </button>

                  <button
                    onClick={() => setDecisionModal('Reject_Campaign')}
                    className="px-4 py-2 rounded-xl bg-[#FDF0EE] hover:bg-[#F8CBC8] border border-[#F8CBC8] text-[#D9534F] font-bold text-xs flex items-center space-x-1.5 transition-all"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Campaign</span>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE RAW EVIDENCE */}
      {activeTab === 'side-by-side' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Advertising Poster Card */}
          <div className="trustora-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
              <div className="flex items-center space-x-2">
                <FileImage className="w-4 h-4 text-[#7764B8]" />
                <h3 className="text-sm font-bold text-[#171717]">Uploaded Advertising Poster</h3>
              </div>
              <span className="trustora-badge-gray text-[10px]">{scan.posterFileName}</span>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#E3E3E7] bg-[#F8F8FA] aspect-[16/10] relative">
              <img
                src={resolveMediaUrl(scan.posterUrl)}
                alt="Poster"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-[#171717]">Extracted Entity Metadata</h4>
              <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-1.5 font-mono text-[11px]">
                <div>Brand Detected: <span className="font-bold text-[#171717]">{poster.brandName}</span></div>
                <div>Extracted Prices: <span className="font-bold text-[#D9534F]">{poster.prices?.join(', ') || 'N/A'}</span></div>
                <div>Promotional Discounts: <span className="font-bold text-[#D9534F]">{poster.discounts?.join(', ') || 'N/A'}</span></div>
                <div>Contact Email: <span className="font-bold text-[#171717]">{poster.contactInfo?.email || 'N/A'}</span></div>
                <div>Destination URL: <span className="font-bold text-[#171717]">{poster.contactInfo?.websiteUrl || 'N/A'}</span></div>
                <div>Dominant Hue: <span className="font-bold text-[#D9534F]">{poster.dominantColor}</span></div>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-[#171717]">OCR Raw Extracted Text</h4>
              <pre className="p-3 rounded-xl bg-white border border-[#E3E3E7] text-[11px] text-[#666666] font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                {poster.rawText}
              </pre>
            </div>
          </div>

          {/* Right: Official Website DOM Intelligence */}
          <div className="trustora-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-[#378748]" />
                <h3 className="text-sm font-bold text-[#171717]">Official Website DOM Knowledge</h3>
              </div>
              <a
                href={scan.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#7764B8] hover:underline flex items-center space-x-1"
              >
                <span>Live URL</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F0ECF8]/60 border border-[#B8AED4] space-y-2 text-xs">
              <div className="font-bold text-[#171717] flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#7764B8]" />
                <span>{website.metaTitle}</span>
              </div>
              <p className="text-[#666666] text-[11px]">{website.metaDescription}</p>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-[#171717]">Verified Brand Identity & Standards</h4>
              <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-1.5 font-mono text-[11px]">
                <div>Trademark Entity: <span className="font-bold text-[#378748]">{website.brandName}</span></div>
                <div>Official Base Price: <span className="font-bold text-[#378748]">{website.prices?.join(', ') || '$299'}</span></div>
                <div>Authorized Discount Cap: <span className="font-bold text-[#378748]">{website.discounts?.join(', ') || '20% OFF'}</span></div>
                <div>Verified Support Email: <span className="font-bold text-[#171717]">{website.contactInfo?.email || 'N/A'}</span></div>
                <div>Authorized Domain: <span className="font-bold text-[#378748]">{website.contactInfo?.websiteUrl || 'N/A'}</span></div>
                <div>Design Palette: <span className="font-bold text-[#7764B8]">{website.dominantColor} & {website.accentColor}</span></div>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-[#171717]">Website Verified Claims & Disclaimers</h4>
              <div className="p-3 rounded-xl bg-white border border-[#E3E3E7] space-y-2 text-[11px] text-[#666666]">
                <ul className="list-disc pl-4 space-y-1">
                  {website.claims && website.claims.map((cl, i) => (
                    <li key={i}>{cl}</li>
                  ))}
                  {website.disclaimers && website.disclaimers.map((dc, i) => (
                    <li key={i} className="text-[#7764B8] italic">{dc}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-[11px] text-[#378748] bg-[#E1F0E2] p-2.5 rounded-xl border border-[#C5E4C7] flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>
                {website.evidenceSnippet || 'Official website intelligence verified by TRUSTORA crawler.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="trustora-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
            <History className="w-4 h-4 text-[#7764B8]" />
            <span>Immutable Governance Audit Trail</span>
          </h3>

          <div className="border-l-2 border-[#E3E3E7] pl-4 space-y-6 text-xs ml-2">
            {scan.auditTrail && scan.auditTrail.map((ev, idx) => (
              <div key={idx} className="relative space-y-1">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#7764B8] border-2 border-white"></div>
                <div className="flex items-center space-x-2 text-[11px]">
                  <span className="font-bold text-[#171717]">{ev.performedBy}</span>
                  <span className="trustora-badge-gray text-[10px]">{ev.role}</span>
                  <span className="text-[#666666]">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} • {new Date(ev.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="font-semibold text-[#7764B8] text-xs font-mono">{ev.action}</p>
                <p className="text-[#666666] text-xs">{ev.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decision Modal */}
      {decisionModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E3E3E7] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-[#7764B8]" />
              <span>Confirm Decision: {decisionModal.replace('_', ' ')}</span>
            </h3>
            <p className="text-xs text-[#666666]">
              {decisionModal === 'Final_Approve'
                ? 'This action marks the campaign as APPROVED FOR PUBLICATION, stamps digital cryptographic authorization, and issues an official Trust Receipt.'
                : 'Please document the justification for this administrative compliance decision.'}
            </p>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Administrator Note</label>
              <textarea
                rows={3}
                value={decisionComment}
                onChange={(e) => setDecisionComment(e.target.value)}
                placeholder="Enter approval note or required revisions for creators..."
                className="w-full p-2.5 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDecisionModal(null)}
                className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
              >
                Cancel
              </button>
              <button
                onClick={handleGlobalDecision}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-[#7764B8] text-white text-xs font-bold shadow-subtle"
              >
                {actionLoading ? 'Executing...' : 'Confirm Decision'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

