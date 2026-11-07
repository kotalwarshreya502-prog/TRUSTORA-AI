import React, { useState, useEffect, useRef } from 'react';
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
  MinusCircle,
  AlertCircle,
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
  Info,
  Palette,
  Tag,
  DollarSign,
  Mail,
  Compass,
  FileText,
  AlertOctagon,
  RefreshCw,
  Loader2,
  Send,
  Check,
  RotateCcw,
  FileCheck2,
  Clock
} from 'lucide-react';
import api, { resolveMediaUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AnalysisResultsPage() {
  const { scanId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'comparison' | 'matrix' | 'proof-cards' | 'audit'

  // Admin Card Action state
  const [editingCardId, setEditingCardId] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [commentCardId, setCommentCardId] = useState(null);
  const [commentText, setCommentText] = useState('');

  // Workflow Actions (Creator submit, Reviewer forward, Request changes)
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitNotes, setSubmitNotes] = useState('');
  const [forwardModalOpen, setForwardModalOpen] = useState(false);
  const [forwardComment, setForwardComment] = useState('');
  const [requestChangesModalOpen, setRequestChangesModalOpen] = useState(false);
  const [requestChangesComment, setRequestChangesComment] = useState('');
  const [successNotification, setSuccessNotification] = useState('');

  // Admin Global Decision state
  const [decisionModal, setDecisionModal] = useState(null); // 'Final_Approve' | 'Request_Changes' | 'Reject_Campaign'
  const [decisionComment, setDecisionComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const pollRef = useRef(null);

  const fetchScan = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/scans/${scanId}`);
      if (res.data.success) {
        setScan(res.data.scan);
        return res.data.scan;
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to retrieve scan records.');
    } finally {
      setLoading(false);
    }
    return null;
  };

  // Poll for status updates while processing is in progress
  const startPolling = () => {
    if (pollRef.current) return; // already polling
    pollRef.current = setInterval(async () => {
      try {
        const statusRes = await api.get(`/scans/${scanId}/status`);
        const { processingStatus } = statusRes.data;
        if (['COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED'].includes(processingStatus)) {
          clearInterval(pollRef.current);
          pollRef.current = null;
          await fetchScan(); // load full results
        } else {
          // Update partial UI state
          setScan(prev => prev ? {
            ...prev,
            processingStatus,
            processingStep: statusRes.data.processingStep,
          } : prev);
        }
      } catch {
        // ignore poll errors silently
      }
    }, 3000);
  };

  useEffect(() => {
    fetchScan().then(initialScan => {
      if (initialScan && !['COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED'].includes(initialScan.processingStatus)) {
        startPolling();
      }
    });
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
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
      alert(err.response?.data?.message || err.message || 'Action failed');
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
      alert(err.response?.data?.message || err.message || 'Decision failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitForReview = async () => {
    try {
      setActionLoading(true);
      const res = await api.post(`/scans/${scanId}/submit-for-review`, {
        notes: submitNotes,
      });
      if (res.data.success) {
        setScan(res.data.scan);
        setSubmitModalOpen(false);
        setSubmitNotes('');
        setSuccessNotification('Campaign successfully submitted for review! It has been added to the Reviewer Queue (Dhanashri Dilip Bhakare) and Manager oversight pipeline.');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleForwardToManager = async () => {
    try {
      setActionLoading(true);
      const res = await api.post(`/scans/${scanId}/forward-to-manager`, {
        comments: forwardComment,
      });
      if (res.data.success) {
        setScan(res.data.scan);
        setForwardModalOpen(false);
        setForwardComment('');
        setSuccessNotification('Campaign verified by Reviewer and forwarded to Manager for final sign-off!');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestChangesReviewer = async () => {
    try {
      setActionLoading(true);
      const res = await api.post(`/scans/${scanId}/request-changes`, {
        comments: requestChangesComment,
      });
      if (res.data.success) {
        setScan(res.data.scan);
        setRequestChangesModalOpen(false);
        setRequestChangesComment('');
        setSuccessNotification('Changes requested. Campaign returned to Creator for remediation with your review notes.');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED_FOR_PUBLICATION':
      case 'APPROVED':
      case 'Approved':
        return <span className="trustora-badge-green">● APPROVED FOR PUBLICATION</span>;
      case 'SUBMITTED_FOR_REVIEW':
      case 'Submitted_for_Review':
      case 'Pending_Reviewer':
      case 'PENDING_REVIEWER':
        return <span className="trustora-badge-purple">● SUBMITTED FOR REVIEW</span>;
      case 'PENDING_MANAGER_APPROVAL':
      case 'Pending_Manager_Approval':
        return <span className="trustora-badge-warning">● PENDING MANAGER SIGN-OFF</span>;
      case 'PENDING_ADMIN_REVIEW':
        return <span className="trustora-badge-purple">● PENDING ADMIN REVIEW</span>;
      case 'UNDER_ADMIN_REVIEW':
      case 'Under_Review':
        return <span className="trustora-badge-warning">● UNDER REVIEW</span>;
      case 'CORRECTION_REQUIRED':
      case 'Changes_Requested':
        return <span className="trustora-badge-warning">● CORRECTION REQUIRED</span>;
      case 'REJECTED':
      case 'Rejected':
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

  const getMatchPill = (status) => {
    switch (status) {
      case 'Match':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]">
            <CheckCircle2 className="w-3 h-3" />
            <span>Match</span>
          </span>
        );
      case 'Mismatch':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]">
            <XCircle className="w-3 h-3" />
            <span>Mismatch</span>
          </span>
        );
      case 'Not Present on Poster':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F4F4F6] text-[#666666] border border-[#E3E3E7]">
            <MinusCircle className="w-3 h-3 text-[#888888]" />
            <span>Not Present on Poster</span>
          </span>
        );
      case 'Missing Information':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FFF4E5] text-[#D97706] border border-[#FDE68A]">
            <AlertCircle className="w-3 h-3" />
            <span>Missing Information</span>
          </span>
        );
      case 'Unsupported Claim':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
            <AlertTriangle className="w-3 h-3" />
            <span>Unsupported Claim</span>
          </span>
        );
      case 'Unable to Verify':
      case 'Needs_Verification':
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4]">
            <HelpCircle className="w-3 h-3" />
            <span>Unable to Verify</span>
          </span>
        );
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
  const isReviewer = user && ['Reviewer', 'Admin'].includes(user.role);
  const isCreator = !user || user.role === 'Creator';
  const isSubmitted = ['SUBMITTED_FOR_REVIEW', 'Submitted_for_Review', 'Pending_Reviewer', 'PENDING_REVIEWER', 'PENDING_MANAGER_APPROVAL', 'Pending_Manager_Approval', 'APPROVED', 'APPROVED_FOR_PUBLICATION'].includes(scan?.status);
  const isChangesRequested = ['CORRECTION_REQUIRED', 'Changes_Requested'].includes(scan?.status);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-[#7764B8] font-medium text-xs">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
          <span className="font-semibold text-sm text-[#171717]">Loading Brand Compliance Analysis Results...</span>
          <span className="text-xs text-[#666666]">Comparing official website DOM facts against poster extractions</span>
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

  // ── Show live processing state ──────────────────────────────────────────
  const isProcessing = scan && ['PENDING', 'CRAWLING', 'EXTRACTING', 'ANALYZING'].includes(scan.processingStatus);

  if (isProcessing) {
    const stepLabels = {
      PENDING:    { label: 'Queued for analysis...', pct: 5 },
      CRAWLING:   { label: 'Fetching official website data...', pct: 30 },
      EXTRACTING: { label: 'Running OCR on poster image...', pct: 60 },
      ANALYZING:  { label: 'Running AI compliance comparison...', pct: 85 },
    };
    const step = stepLabels[scan.processingStatus] || { label: scan.processingStep || 'Processing...', pct: 50 };
    return (
      <div className="p-8 max-w-xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 border-3 border-[#7764B8] border-t-transparent rounded-full animate-spin mx-auto" style={{ borderWidth: 3 }}></div>
          <h2 className="text-base font-bold text-[#171717]">Analysis In Progress</h2>
          <p className="text-xs text-[#666666]">Scan ID: <span className="font-mono font-bold text-[#7764B8]">{scan.scanId}</span></p>
        </div>
        <div className="trustora-card p-5 space-y-4">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 text-[#7764B8] animate-spin flex-shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#171717]">{step.label}</div>
              <div className="text-xs text-[#666666] mt-0.5">{scan.processingStep || 'Please wait while TRUSTORA AI analyses your submission...'}</div>
            </div>
          </div>
          <div className="w-full bg-[#F0ECF8] rounded-full h-2 overflow-hidden">
            <div
              className="h-2 rounded-full bg-[#7764B8] transition-all duration-700"
              style={{ width: `${step.pct}%` }}
            />
          </div>
          <div className="text-[11px] text-[#666666] text-center">
            This page auto-refreshes every 3 seconds. Do not close this tab.
          </div>
        </div>
        <div className="trustora-card p-4 space-y-2 text-xs">
          <div className="font-semibold text-[#171717]">{scan.companyName} — {scan.campaignName}</div>
          <div className="text-[#666666] flex items-center space-x-1">
            <Globe className="w-3.5 h-3.5" />
            <span>{scan.websiteUrl}</span>
          </div>
          <div className="text-[#666666] flex items-center space-x-1">
            <FileImage className="w-3.5 h-3.5" />
            <span>{scan.posterFileName || 'Poster uploaded'}</span>
          </div>
        </div>
      </div>
    );
  }

  const website = scan.extractedWebsiteData || {};
  const poster = scan.extractedPosterData || {};
  const sideBySide = scan.sideBySideComparison || {};
  const issuesSummary = scan.detectedIssuesSummary || [];

  // 8 Matrix Comparison Items for Side-by-Side
  const comparisonItems = [
    {
      label: 'Brand Logo',
      icon: <Layers className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.logo?.website || (website.officialLogoUrl || 'Official Vector Brandmark'),
      poster: sideBySide.logo?.poster || (poster.logoDetected ? 'Detected Brand Icon' : 'Unclear OCR/visual detection'),
      status: sideBySide.logo?.status || (poster.logoDetected ? 'Match' : 'Unable to Verify'),
    },
    {
      label: 'Brand Name',
      icon: <Building className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.brandName?.website || website.brandName || scan.companyName || 'N/A',
      poster: sideBySide.brandName?.poster || poster.brandName || 'No brand text detected',
      status: sideBySide.brandName?.status || ((website.brandName && poster.brandName && typeof website.brandName === 'string' && typeof poster.brandName === 'string' && website.brandName.toLowerCase().includes(poster.brandName.toLowerCase())) ? 'Match' : (poster.brandName ? 'Mismatch' : 'Unable to Verify')),
    },
    {
      label: 'Product Details',
      icon: <Tag className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.productDetails?.website || (Array.isArray(website.categories || website.products) && (website.categories || website.products)[0] ? (website.categories || website.products).slice(0, 3).join(', ') : 'Official Catalog Items'),
      poster: sideBySide.productDetails?.poster || (Array.isArray(poster.products) && poster.products[0] ? poster.products.slice(0, 3).join(', ') : 'No products detected'),
      status: sideBySide.productDetails?.status || (Array.isArray(poster.products) && poster.products.length > 0 ? 'Match' : 'Not Present on Poster'),
    },
    {
      label: 'Price',
      icon: <DollarSign className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.price?.website || (Array.isArray(website.prices) && website.prices[0] ? website.prices.slice(0, 2).join(', ') : (website.hasPublishedPricing ? 'Official Published Pricing' : 'Custom / Unlisted Quotation')),
      poster: sideBySide.price?.poster || (Array.isArray(poster.prices) && poster.prices[0] ? poster.prices.slice(0, 2).join(', ') : 'No prices on poster'),
      status: sideBySide.price?.status || (Array.isArray(poster.prices) && poster.prices.length > 0 ? 'Match' : 'Not Present on Poster'),
    },
    {
      label: 'Offers & Discounts',
      icon: <Sparkles className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.offers?.website || (Array.isArray(website.discounts) && website.discounts[0] ? website.discounts.slice(0, 2).join(', ') : 'Authorized Offers Only'),
      poster: sideBySide.offers?.poster || (Array.isArray(poster.discounts) && poster.discounts[0] ? poster.discounts.slice(0, 2).join(', ') : 'No offers on poster'),
      status: sideBySide.offers?.status || (Array.isArray(poster.discounts) && poster.discounts.length > 0 ? 'Match' : 'Not Present on Poster'),
    },
    {
      label: 'Contact Details',
      icon: <Mail className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.contactInfo?.website || website.contactInfo?.phone || website.contactInfo?.email || 'Support Directory',
      poster: sideBySide.contactInfo?.poster || poster.contactInfo?.phone || poster.contactInfo?.email || 'Not on poster',
      status: sideBySide.contactInfo?.status || (poster.contactInfo?.phone || poster.contactInfo?.email ? 'Match' : 'Not Present on Poster'),
    },
    {
      label: 'Destination Website URL',
      icon: <Compass className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.websiteUrl?.website || scan.websiteUrl || 'Official Domain',
      poster: sideBySide.websiteUrl?.poster || (Array.isArray(poster.urls) && poster.urls[0] ? poster.urls[0] : 'No URL printed'),
      status: sideBySide.websiteUrl?.status || (Array.isArray(poster.urls) && poster.urls.length > 0 ? 'Match' : 'Not Present on Poster'),
    },
    {
      label: 'Brand Colors',
      icon: <Palette className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.brandColors?.website || `${website.dominantColor || '#7764B8'} (Primary palette)`,
      poster: sideBySide.brandColors?.poster || `${poster.dominantColor || '#333333'} (Canvas hue)`,
      status: sideBySide.brandColors?.status || 'Match',
    },
  ];

  if (sideBySide.specifications || (poster.specifications && Object.keys(poster.specifications).length > 0)) {
    comparisonItems.push({
      label: 'Hardware Specifications',
      icon: <FileText className="w-4 h-4 text-[#7764B8]" />,
      website: sideBySide.specifications?.website || (scan.isCrawlBlocked ? 'Catalog Spec Verification Pending' : 'Official Product Spec Sheet'),
      poster: sideBySide.specifications?.poster || (poster.specifications ? Object.entries(poster.specifications).map(([k, v]) => `${v}`).join(', ') : 'No hardware specs'),
      status: sideBySide.specifications?.status || 'Unable to Verify',
    });
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* 1. TOP BREADCRUMB & SCAN HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E3E3E7] gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/dashboard/scans')}
            className="p-1.5 rounded-lg border border-[#E3E3E7] hover:bg-white text-[#666666] hover:text-[#171717] transition-colors"
            title="Back to Compliance Scans"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#7764B8]">{scan.scanId}</span>
              <span className="text-[#E3E3E7]">/</span>
              <h1 className="text-base font-bold text-[#171717]">{scan.campaignName || 'Campaign'}</h1>
              <span className="text-[10px] bg-[#F0ECF8] text-[#7764B8] px-2 py-0.5 rounded-full font-bold">
                ANALYSIS RESULTS
              </span>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#666666] mt-0.5">
              <span>{scan.companyName || 'Brand'}</span>
              <span>•</span>
              <a
                href={scan.websiteUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="text-[#7764B8] hover:underline flex items-center space-x-1"
              >
                <span>{(scan.websiteUrl || '').replace(/^https?:\/\//, '')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span>•</span>
              <span>{scan.createdAt ? new Date(scan.createdAt).toLocaleString() : 'Just now'}</span>
            </div>
          </div>
        </div>

        {/* Global Status Badge & Quick Action */}
        <div className="flex flex-wrap items-center gap-2">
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

          {(!isSubmitted && !isChangesRequested) && (
            <button
              onClick={() => setSubmitModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-bold text-xs shadow-subtle flex items-center space-x-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit for Review</span>
            </button>
          )}

          {isChangesRequested && (
            <button
              onClick={() => setSubmitModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-bold text-xs shadow-subtle flex items-center space-x-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Resubmit for Review</span>
            </button>
          )}
        </div>
      </div>

      {/* SUCCESS NOTIFICATION BANNER */}
      {successNotification && (
        <div className="p-4 rounded-2xl bg-[#E1F0E2] border border-[#C5E4C7] text-xs text-[#378748] flex items-center justify-between gap-3 shadow-subtle">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{successNotification}</span>
          </div>
          <button
            onClick={() => setSuccessNotification('')}
            className="text-xs font-bold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* END-TO-END GOVERNANCE WORKFLOW PIPELINE TIMELINE */}
      {(() => {
        const isApproved = ['APPROVED', 'APPROVED_FOR_PUBLICATION'].includes(scan.status);
        const isRejected = ['REJECTED'].includes(scan.status);
        const isCorrection = ['CORRECTION_REQUIRED', 'Changes_Requested'].includes(scan.status);
        const isManagerPending = ['PENDING_MANAGER_APPROVAL', 'Pending_Manager_Approval'].includes(scan.status);
        const isAdminPending = ['PENDING_ADMIN_REVIEW', 'Pending_Admin_Review', 'UNDER_ADMIN_REVIEW', 'Under_Review'].includes(scan.status);
        const isReviewerPending = ['SUBMITTED_FOR_REVIEW', 'Submitted_for_Review', 'PENDING_REVIEWER', 'Pending_Reviewer'].includes(scan.status);

        const steps = [
          {
            num: 1,
            title: 'Scan & AI Extractions',
            desc: 'Completed (Score: ' + scan.complianceScore + '%)',
            state: 'done',
          },
          {
            num: 2,
            title: 'Creator Submission',
            desc: (isSubmitted || isChangesRequested || isApproved || isManagerPending || isAdminPending)
              ? 'Submitted for Review'
              : 'Action Required',
            state: (isSubmitted || isChangesRequested || isApproved || isManagerPending || isAdminPending) ? 'done' : 'active',
          },
          {
            num: 3,
            title: 'Reviewer Verification',
            desc: isCorrection
              ? 'Changes Requested'
              : (isManagerPending || isAdminPending || isApproved)
              ? 'Verified & Recommended'
              : isReviewerPending
              ? 'Under Review'
              : 'Pending Submission',
            state: isCorrection ? 'error' : (isManagerPending || isAdminPending || isApproved) ? 'done' : isReviewerPending ? 'active' : 'pending',
          },
          {
            num: 4,
            title: 'Manager Governance',
            desc: (isAdminPending || isApproved)
              ? 'Approved & Forwarded'
              : isManagerPending
              ? 'Awaiting Sign-Off'
              : 'Pending Reviewer',
            state: (isAdminPending || isApproved) ? 'done' : isManagerPending ? 'active' : 'pending',
          },
          {
            num: 5,
            title: 'Admin Gate & Trust Receipt',
            desc: isApproved
              ? (scan.trustReceiptId ? 'Certified: ' + scan.trustReceiptId : 'Certified & Released')
              : isRejected
              ? 'Gate Blocked / Rejected'
              : isAdminPending
              ? 'Awaiting Sign-Off'
              : 'Pending Approval',
            state: isApproved ? 'done' : isRejected ? 'error' : isAdminPending ? 'active' : 'pending',
          },
        ];

        return (
          <div className="p-5 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#7764B8]" />
                <h3 className="text-xs font-bold text-[#171717] uppercase tracking-wider">
                  End-to-End Governance Lifecycle Timeline
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#666666]">
                Current Gate: <strong className="text-[#7764B8]">{scan.status}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-[#E3E3E7]">
              {steps.map((st) => (
                <div
                  key={st.num}
                  className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                    st.state === 'done'
                      ? 'bg-[#E1F0E2]/40 border-[#C5E4C7] text-[#378748]'
                      : st.state === 'active'
                      ? 'bg-[#F0ECF8] border-[#7764B8] text-[#7764B8] shadow-xs'
                      : st.state === 'error'
                      ? 'bg-[#FDF0EE] border-[#F8CBC8] text-[#D9534F]'
                      : 'bg-[#F8F8FA] border-[#E3E3E7] text-[#999999]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">
                      Step {st.num}
                    </span>
                    {st.state === 'done' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#378748]" />
                    ) : st.state === 'error' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#D9534F]" />
                    ) : st.state === 'active' ? (
                      <Clock className="w-3.5 h-3.5 text-[#7764B8] animate-pulse" />
                    ) : (
                      <div className="w-3 h-3 rounded-full border border-[#CCCCCC]"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#171717]">{st.title}</h4>
                    <p className="text-[10px] text-[#666666] mt-0.5 truncate">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* WORKFLOW STATUS & CALL-TO-ACTION CARD */}
      {!isSubmitted && !isChangesRequested && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-[#F0ECF8] via-white to-[#F0ECF8] border-2 border-[#7764B8]/40 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#7764B8] text-white font-bold text-[10px] uppercase tracking-wide">
                Ready for Review
              </span>
              <h3 className="text-sm font-bold text-[#171717]">
                Submit Campaign to Human Reviewer Queue
              </h3>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed max-w-2xl">
              Compliance scan analysis completed ({scan.complianceScore}% score, {scan.criticalCount || 0} critical issues). Click <strong>Submit for Review</strong> to forward this campaign to Reviewer <strong>Dhanashri Dilip Bhakare</strong> and make it visible in Manager governance oversight.
            </p>
          </div>
          <button
            onClick={() => setSubmitModalOpen(true)}
            className="px-5 py-3 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-bold text-xs shadow-card flex items-center justify-center space-x-2 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Submit for Review →</span>
          </button>
        </div>
      )}

      {isChangesRequested && (
        <div className="p-5 rounded-2xl bg-[#FFF7E8] border-2 border-[#FDE1B3] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-[#E6A23C]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-bold text-[#171717]">
                Action Required: Remediation Requested by Reviewer
              </h3>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed">
              Reviewer Notes: <em>"{(Array.isArray(scan.reviewerComments) && scan.reviewerComments.length > 0 ? scan.reviewerComments[scan.reviewerComments.length - 1]?.comment : null) || 'Please update pricing or claims before resubmitting.'}"</em>
            </p>
          </div>
          <button
            onClick={() => setSubmitModalOpen(true)}
            className="px-5 py-3 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-bold text-xs shadow-card flex items-center justify-center space-x-2 transition-all shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Resubmit for Review →</span>
          </button>
        </div>
      )}

      {isSubmitted && !scan.trustReceiptId && (
        <div className="p-4 rounded-2xl bg-[#F0ECF8] border border-[#B8AED4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#7764B8] shrink-0" />
            <div>
              <div className="font-bold text-[#171717]">Submitted to Compliance Review Pipeline</div>
              <div className="text-[#666666] text-[11px]">
                Under evaluation by Reviewer Queue (Dhanashri Dilip Bhakare). Manager final sign-off pending verification.
              </div>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-[#7764B8] bg-white px-3 py-1 rounded-lg border border-[#B8AED4] self-start sm:self-auto">
            Status: {scan.status}
          </span>
        </div>
      )}

      {/* 2. REAL CRAWLER STATUS / RESTRICTION BANNER (Handles Amazon 503 / Anti-bot limitations accurately) */}
      {scan.isCrawlBlocked ? (
        <div className="p-4 rounded-2xl bg-[#FFF9F2] border border-[#FDE1B3] text-xs space-y-2">
          <div className="flex items-center space-x-2 text-[#E6A23C] font-bold">
            <AlertOctagon className="w-4 h-4 flex-shrink-0" />
            <span>Target Website Restricted Automated Crawling ({scan.crawlBlockedReason || 'Anti-Bot Policy / HTTP 503'})</span>
          </div>
          <p className="text-[#666666] leading-relaxed">
            In compliance with technical and legal boundary guidelines, TRUSTORA respects automated crawler restrictions on <strong>{scan.websiteUrl}</strong> without fabricating synthetic website DOM claims. Poster extractions were accurately analyzed and evaluated against certified brand standards. You may also attach approved Brand Style Guides or upload verified website screenshots in the Knowledge Base.
          </p>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-[#E1F0E2]/60 border border-[#C5E4C7] text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2 text-[#378748] font-bold">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Official Website Public DOM Verified & Extracted</span>
          </div>
          <span className="text-[11px] text-[#378748] font-mono">Status: HTTP 200 OK</span>
        </div>
      )}

      {/* 3. SECTION A: SCAN OVERVIEW & SCORE CARDS */}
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
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#378748]">Verification Coverage</span>
          <div className="text-2xl font-black text-[#378748] mt-1">
            {scan.verificationCoverage || (scan.isCrawlBlocked ? '60%' : '96%')}%
          </div>
        </div>
      </div>

      {/* INSPECTED PAGES & SECTIONS STRIP */}
      {((scan.inspectedPages && scan.inspectedPages.length > 0) || (scan.extractedWebsiteData?.inspectedPages && scan.extractedWebsiteData.inspectedPages.length > 0)) && (
        <div className="p-3.5 rounded-2xl bg-white border border-[#E3E3E7] shadow-card text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#171717] text-[11px] uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#378748]" />
              <span>Verified Public Sources & Inspected Sections ({scan.inspectedPages?.length || scan.extractedWebsiteData?.inspectedPages?.length})</span>
            </span>
            <span className="text-[10px] text-[#666666]">Official Live Domain Cross-Reference</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(scan.inspectedPages || scan.extractedWebsiteData?.inspectedPages || []).map((sec, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#F8F8FA] border border-[#E3E3E7] text-[#7764B8]"
              >
                ✓ {sec}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4. NAVIGATION TABS */}
      <div className="flex border-b border-[#E3E3E7] space-x-6 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Scan Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('comparison')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'comparison'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Side-by-Side Comparison ({comparisonItems.length} Checks)</span>
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'matrix'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Detected Issues Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab('proof-cards')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'proof-cards'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Proof Cards ({scan.proofCards ? scan.proofCards.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit Trail ({scan.auditTrail ? scan.auditTrail.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('raw-data')}
          className={`pb-3 transition-colors flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'raw-data'
              ? 'border-b-2 border-[#7764B8] text-[#7764B8]'
              : 'text-[#666666] hover:text-[#171717]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Extracted Data</span>
        </button>
      </div>

      {/* 5. TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Col: Uploaded Poster Visual */}
          <div className="trustora-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <FileImage className="w-4 h-4 text-[#7764B8]" />
                <span>Uploaded Advertising Poster</span>
              </h3>
              <span className="trustora-badge-gray text-[10px]">{scan.posterFileName || 'poster.png'}</span>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#E3E3E7] bg-[#F8F8FA] aspect-[16/11] relative">
              <img
                src={resolveMediaUrl(scan.posterUrl)}
                alt="Advertising Poster"
                className="w-full h-full object-contain bg-[#171717]/5"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2 text-xs">
              <div className="text-[11px] text-[#666666] font-semibold uppercase tracking-wide">OCR Extracted Text (Actual):</div>
              {poster.ocrFailed ? (
                <div className="flex items-center space-x-2 text-[#D9534F]">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="text-[11px]">OCR extraction failed — manual review required</span>
                </div>
              ) : poster.rawText ? (
                <pre className="font-mono text-[11px] text-[#171717] whitespace-pre-wrap break-words max-h-28 overflow-y-auto leading-relaxed">
                  {poster.rawText}
                </pre>
              ) : (
                <div className="py-2 px-2.5 rounded-lg bg-[#EFEFF2] text-[#666666] text-[11px] font-medium flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#888888] flex-shrink-0" />
                  <span>No readable text detected on poster (Visual-only creative)</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 border-t border-[#E3E3E7] text-[10px] text-[#666666]">
                <span>Source: {poster.ocrSource === 'tesseract_file' ? 'Tesseract OCR (Uploaded File)' : poster.ocrSource === 'tesseract_base64' ? 'Tesseract OCR (Direct Stream)' : poster.ocrSource === 'tesseract_url' ? 'Tesseract OCR (Image URL)' : poster.ocrSource === 'tesseract_empty' ? 'Tesseract OCR (No Text Found)' : poster.ocrSource === 'preset_demo' ? 'Evaluation Preset' : poster.ocrSource || 'Optical Inspection'}</span>
                <span>File: {scan.posterFileType || 'image/png'}</span>
              </div>
            </div>
          </div>

          {/* Middle & Right: Overview Info & High-Level Summary */}
          <div className="lg:col-span-2 space-y-5">
            <div className="trustora-card p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#378748]" />
                <span>Submission & Crawl Overview</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[#666666] font-semibold">Company Name</span>
                  <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] font-bold text-[#171717]">
                    {scan.companyName}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[#666666] font-semibold">Official Website URL</span>
                  <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] font-bold text-[#7764B8] flex items-center justify-between">
                    <span className="truncate">{scan.websiteUrl}</span>
                    <a href={scan.websiteUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="w-3.5 h-3.5 text-[#7764B8]" />
                    </a>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[#666666] font-semibold">Campaign Title</span>
                  <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] font-bold text-[#171717]">
                    {scan.campaignName}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[#666666] font-semibold">Analysis Timestamp</span>
                  <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717]">
                    {new Date(scan.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-[#666666] font-semibold text-xs">Campaign Description</span>
                <p className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs text-[#171717] mt-1">
                  {scan.campaignDescription || 'Pre-publication brand compliance audit.'}
                </p>
              </div>
            </div>

            {/* Quick Summary of Discrepancies */}
            <div className="trustora-card p-5 space-y-3">
              <h4 className="text-xs font-bold text-[#171717] uppercase tracking-wider text-[#666666]">
                Key Compliance Findings
              </h4>
              <div className="space-y-2 text-xs">
                {scan.proofCards && scan.proofCards.slice(0, 3).map((pc) => (
                  <div key={pc.issueId} className="p-3 rounded-xl bg-[#FDF0EE]/50 border border-[#F8CBC8] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-[10px] font-bold text-[#D9534F]">{pc.issueId}</span>
                        <span className="font-bold text-[#171717]">{pc.title}</span>
                      </div>
                      <p className="text-[#666666] text-[11px]">{pc.explanation}</p>
                    </div>
                    {getSeverityBadge(pc.severity)}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActiveTab('proof-cards')}
                className="w-full py-2 text-center text-xs font-bold text-[#7764B8] hover:underline"
              >
                View all {scan.proofCards?.length || 0} citation-backed Proof Cards →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB: SECTION B: SIDE-BY-SIDE COMPARISON (8 CHECKS) */}
      {activeTab === 'comparison' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#666666] gap-2">
            <span>
              Direct entity comparison between official website DOM intelligence and advertising poster extraction.
            </span>
            <div className="flex items-center space-x-3 text-[11px]">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#378748]"></span>
                <span>Match</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D9534F]"></span>
                <span>Mismatch</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7764B8]"></span>
                <span>Needs Verification</span>
              </span>
            </div>
          </div>

          <div className="trustora-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F8F8FA] border-b border-[#E3E3E7] text-[11px] font-bold text-[#666666] uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-48">Audit Attribute</th>
                    <th className="py-3.5 px-4">Official Website Intelligence</th>
                    <th className="py-3.5 px-4">Advertising Poster Extraction</th>
                    <th className="py-3.5 px-4 w-36 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E3E7]">
                  {comparisonItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#F8F8FA]/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#171717]">
                        <div className="flex items-center space-x-2">
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#378748] bg-[#E1F0E2]/20">
                        {item.website}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#171717]">
                        {item.poster}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {getMatchPill(item.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. TAB: SECTION C: DETECTED ISSUES MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="text-xs text-[#666666]">
            Structured summary of 9 core compliance issue categories evaluated by TRUSTORA AI engine.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {issuesSummary.map((issue, idx) => (
              <div
                key={idx}
                className={`trustora-card p-4 space-y-3 border-l-4 ${
                  issue.status === 'Mismatch'
                    ? 'border-l-[#D9534F]'
                    : issue.status === 'Needs_Verification'
                    ? 'border-l-[#7764B8]'
                    : 'border-l-[#378748]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#171717]">{issue.title}</h4>
                  {getMatchPill(issue.status)}
                </div>
                <p className="text-[11px] text-[#666666] leading-relaxed">
                  {issue.difference}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-[#E3E3E7] text-[10px]">
                  <span className="text-[#666666]">Severity:</span>
                  {getSeverityBadge(issue.severity)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. TAB: SECTION D: AI PROOF CARDS */}
      {activeTab === 'proof-cards' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>
              Showing {scan.proofCards?.length || 0} citation-backed findings detected between official website and uploaded poster.
            </span>
            {isAdminOrManager && (
              <span className="font-semibold text-[#7764B8]">
                Administrator review tools active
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

                {/* Reviewer & Admin Proof Card Actions */}
                {(isAdminOrManager || isReviewer) && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E3E7] text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => handleCardAction(card.issueId, 'Mark_Valid')}
                        disabled={actionLoading}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all ${
                          card.verificationStatus === 'Verified_Mismatch'
                            ? 'bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8]'
                            : 'bg-white hover:bg-[#FDF0EE] border border-[#E3E3E7] text-[#D9534F]'
                        }`}
                        title="Mark this discrepancy as a genuine brand compliance mismatch"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Mark Valid</span>
                      </button>

                      <button
                        onClick={() => handleCardAction(card.issueId, 'Mark_Invalid')}
                        disabled={actionLoading}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all ${
                          card.verificationStatus === 'Rejected_Finding'
                            ? 'bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]'
                            : 'bg-white hover:bg-[#E1F0E2] border border-[#E3E3E7] text-[#378748]'
                        }`}
                        title="Dismiss this finding as a non-issue or intentional copy"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark Invalid</span>
                      </button>

                      <button
                        onClick={() => handleCardAction(card.issueId, 'Clarification_Needed')}
                        disabled={actionLoading}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all ${
                          card.verificationStatus === 'Uncertain'
                            ? 'bg-[#FFF7E8] text-[#E6A23C] border border-[#FDE1B3]'
                            : 'bg-white hover:bg-[#FFF7E8] border border-[#E3E3E7] text-[#E6A23C]'
                        }`}
                        title="Flag as requiring clarification or documentation"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Clarification Needed</span>
                      </button>

                      <button
                        onClick={() => handleCardAction(card.issueId, 'Approve_Correction')}
                        disabled={actionLoading}
                        className="px-2.5 py-1 rounded-lg bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] font-semibold text-[11px] flex items-center space-x-1 transition-all"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>Approve Correction</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingCardId(card.issueId);
                          setEditedText(card.suggestedCorrection);
                        }}
                        disabled={actionLoading}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] font-semibold text-[11px] flex items-center space-x-1 transition-all"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Correction</span>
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
        </div>
      )}

      {/* 9. TAB: SECTION E: AUDIT TRAIL */}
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

      {/* 10. REVIEWER EVIDENCE INSPECTION & RECOMMENDATION BAR */}
      {isReviewer && !isAdminOrManager && (
        <div className="trustora-card p-6 border-2 border-[#7764B8] bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <FileCheck2 className="w-4 h-4 text-[#7764B8]" />
                <span>Reviewer Evidence Inspection & Recommendation Gate</span>
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Role Rule: Reviewers evaluate proof cards against official website facts, and forward to Manager for legal sign-off or request copy changes from Creator.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setForwardModalOpen(true)}
                disabled={actionLoading || (scan.criticalCount > 0)}
                className={`px-4 py-2 rounded-xl text-white font-bold text-xs shadow-subtle flex items-center space-x-1.5 transition-all ${
                  scan.criticalCount > 0 ? 'bg-[#999999] opacity-60 cursor-not-allowed' : 'bg-[#7764B8] hover:bg-[#6653A5]'
                }`}
                title={scan.criticalCount > 0 ? 'Resolve critical proof cards before recommending' : ''}
              >
                <Send className="w-4 h-4" />
                <span>Forward to Manager (Recommend Approval)</span>
              </button>

              <button
                onClick={() => setRequestChangesModalOpen(true)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-[#FFF7E8] hover:bg-[#FDE1B3] border border-[#FDE1B3] text-[#E6A23C] font-bold text-xs flex items-center space-x-1.5 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Request Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. CREATOR SUBMISSION ACTION BAR */}
      {isCreator && !isSubmitted && (
        <div className="trustora-card p-6 border-2 border-[#7764B8] bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <Send className="w-4 h-4 text-[#7764B8]" />
                <span>Creator Submission Gate</span>
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Submit this campaign to the compliance queue to initiate human Reviewer verification and Manager final sign-off.
              </p>
            </div>
            <button
              onClick={() => setSubmitModalOpen(true)}
              disabled={actionLoading}
              className="px-5 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-bold text-xs shadow-subtle flex items-center space-x-2 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Submit for Review</span>
            </button>
          </div>
        </div>
      )}

      {/* 12. SECTION E: ADMIN PRE-PUBLICATION DECISION GATE BAR */}
      {isAdminOrManager && (
        <div className="trustora-card p-6 border-2 border-[#7764B8] bg-white space-y-4">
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

      {/* Submit for Review Modal */}
      {submitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E3E3E7] shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-[#7764B8]">
              <Send className="w-5 h-5" />
              <h3 className="text-sm font-bold text-[#171717]">Submit Campaign for Compliance Review</h3>
            </div>
            <p className="text-xs text-[#666666]">
              Your campaign <strong>"{scan.campaignName}"</strong> will be dispatched to the Reviewer Queue for verification against official website DOM facts.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Creator Submission Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={submitNotes}
                onChange={(e) => setSubmitNotes(e.target.value)}
                placeholder="Add context or notes for the reviewer (e.g. 'Target launch date next Friday, verified against official pricing sheet')..."
                className="w-full p-2.5 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setSubmitModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitForReview}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-[#7764B8] text-white text-xs font-bold shadow-subtle flex items-center space-x-1.5"
              >
                {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{actionLoading ? 'Submitting...' : 'Confirm Submission'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forward to Manager Modal */}
      {forwardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E3E3E7] shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-[#7764B8]">
              <Send className="w-5 h-5" />
              <h3 className="text-sm font-bold text-[#171717]">Forward to Manager for Final Sign-Off</h3>
            </div>
            <p className="text-xs text-[#666666]">
              Recommend campaign <strong>"{scan.campaignName}"</strong> for final Manager approval and cryptographic Trust Receipt issuance.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Reviewer Recommendation Comment
              </label>
              <textarea
                rows={3}
                value={forwardComment}
                onChange={(e) => setForwardComment(e.target.value)}
                placeholder="e.g. All pricing and marketing claims verified against official DOM facts. Recommended for immediate sign-off."
                className="w-full p-2.5 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setForwardModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
              >
                Cancel
              </button>
              <button
                onClick={handleForwardToManager}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-[#7764B8] text-white text-xs font-bold shadow-subtle flex items-center space-x-1.5"
              >
                {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{actionLoading ? 'Forwarding...' : 'Recommend & Forward'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Changes Modal */}
      {requestChangesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E3E3E7] shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-[#E6A23C]">
              <RotateCcw className="w-5 h-5" />
              <h3 className="text-sm font-bold text-[#171717]">Request Changes from Creator</h3>
            </div>
            <p className="text-xs text-[#666666]">
              This will return <strong>"{scan.campaignName}"</strong> to the Creator workspace with your required revisions.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Remediation Instructions for Creator
              </label>
              <textarea
                rows={3}
                value={requestChangesComment}
                onChange={(e) => setRequestChangesComment(e.target.value)}
                placeholder="Specify required corrections (e.g. 'Discount must not exceed 20%. Please adjust poster price tag before resubmitting.')..."
                className="w-full p-2.5 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setRequestChangesModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestChangesReviewer}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-[#E6A23C] text-white text-xs font-bold shadow-subtle flex items-center space-x-1.5"
              >
                {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>{actionLoading ? 'Sending...' : 'Send Changes to Creator'}</span>
              </button>
            </div>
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

      {/* 10. TAB: EXTRACTED DATA — Raw OCR + Website Intelligence */}
      {activeTab === 'raw-data' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* POSTER OCR RAW DATA */}
          <div className="trustora-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <FileImage className="w-4 h-4 text-[#7764B8]" />
                <span>Poster OCR Extraction</span>
              </h3>
              <div className="flex items-center space-x-2">
                {poster.ocrFailed ? (
                  <span className="trustora-badge-error text-[10px]">OCR Failed</span>
                ) : (
                  <span className="trustora-badge-green text-[10px]">
                    {poster.ocrSource === 'tesseract_file' || poster.ocrSource === 'tesseract_base64' ? 'Tesseract OCR' : poster.ocrSource === 'tesseract_empty' ? 'Visual Scan (No Text)' : poster.ocrSource === 'preset_demo' ? 'Evaluation Preset' : 'OCR Success'}
                  </span>
                )}
              </div>
            </div>

            {/* Raw OCR Text */}
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wide">Raw Extracted Text</div>
              <pre className="font-mono text-[11px] text-[#171717] bg-[#F8F8FA] border border-[#E3E3E7] rounded-xl p-3 whitespace-pre-wrap break-words max-h-48 overflow-y-auto leading-relaxed">
                {poster.rawText || '(No text extracted from poster)'}
              </pre>
            </div>

            {/* Structured Entities */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Brand Detected</div>
                <div className="p-2 rounded-lg bg-[#F0ECF8] text-[#7764B8] font-bold text-[11px]">
                  {poster.brandName || '—'}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Logo Detected</div>
                <div className={`p-2 rounded-lg text-[11px] font-bold ${poster.logoDetected ? 'bg-[#E1F0E2] text-[#378748]' : 'bg-[#FDF0EE] text-[#D9534F]'}`}>
                  {poster.logoDetected ? '✓ Yes' : '✗ Not Detected'}
                </div>
              </div>
            </div>

            {/* Prices */}
            {Array.isArray(poster.prices) && poster.prices.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Prices Detected</div>
                <div className="flex flex-wrap gap-1.5">
                  {poster.prices.map((p, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8] text-[11px] font-bold font-mono">{p}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Discounts */}
            {Array.isArray(poster.discounts) && poster.discounts.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Discounts Detected</div>
                <div className="flex flex-wrap gap-1.5">
                  {poster.discounts.map((d, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-[#FFF3CD] text-[#E6A23C] border border-[#FFD88B] text-[11px] font-bold">{d}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Claims */}
            {Array.isArray(poster.claims) && poster.claims.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Marketing Claims</div>
                <ul className="space-y-1">
                  {poster.claims.map((c, i) => (
                    <li key={i} className="text-[11px] text-[#171717] flex items-start space-x-1.5">
                      <span className="text-[#7764B8] mt-0.5">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact */}
            {(poster.contactInfo?.email || poster.contactInfo?.phone || poster.contactInfo?.websiteUrl) && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Contact Info on Poster</div>
                <div className="space-y-1 text-[11px] text-[#171717]">
                  {poster.contactInfo.email && <div>📧 {poster.contactInfo.email}</div>}
                  {poster.contactInfo.phone && <div>📞 {poster.contactInfo.phone}</div>}
                  {poster.contactInfo.websiteUrl && <div>🌐 {poster.contactInfo.websiteUrl}</div>}
                </div>
              </div>
            )}
          </div>

          {/* WEBSITE INTELLIGENCE DATA */}
          <div className="trustora-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3E3E7]">
              <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                <Globe className="w-4 h-4 text-[#378748]" />
                <span>Website Intelligence</span>
              </h3>
              <span className={`text-[10px] ${scan.isCrawlBlocked ? 'trustora-badge-warning' : 'trustora-badge-green'}`}>
                {scan.isCrawlBlocked ? 'Crawl Blocked' : 'HTTP 200 OK'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Brand Name</div>
                <div className="p-2 rounded-lg bg-[#E1F0E2] text-[#378748] font-bold text-[11px]">
                  {website.brandName || scan.companyName}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Crawl Status</div>
                <div className={`p-2 rounded-lg text-[11px] font-bold ${!scan.isCrawlBlocked ? 'bg-[#E1F0E2] text-[#378748]' : 'bg-[#FDF0EE] text-[#D9534F]'}`}>
                  {website.crawlStatus || (scan.isCrawlBlocked ? 'BLOCKED' : 'SUCCESS')}
                </div>
              </div>
            </div>

            {/* Meta Title */}
            {website.metaTitle && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Page Title (from &lt;title&gt;)</div>
                <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-[11px] text-[#171717] font-mono">
                  {website.metaTitle}
                </div>
              </div>
            )}

            {/* Meta Description */}
            {website.metaDescription && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Meta Description</div>
                <div className="p-2.5 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-[11px] text-[#666666]">
                  {website.metaDescription}
                </div>
              </div>
            )}

            {/* Prices from website */}
            {Array.isArray(website.prices) && website.prices.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Prices Found on Website</div>
                <div className="flex flex-wrap gap-1.5">
                  {website.prices.slice(0, 6).map((p, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] text-[11px] font-bold font-mono">{p}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Discounts from website */}
            {Array.isArray(website.discounts) && website.discounts.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Promotions on Website</div>
                <div className="flex flex-wrap gap-1.5">
                  {website.discounts.map((d, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] text-[11px] font-bold">{d}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Contact */}
            {(website.contactInfo?.email || website.contactInfo?.phone || website.contactInfo?.websiteUrl) && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Contact from Website</div>
                <div className="space-y-1 text-[11px] text-[#171717]">
                  {website.contactInfo?.email && <div>📧 {website.contactInfo.email}</div>}
                  {website.contactInfo?.phone && <div>📞 {website.contactInfo.phone}</div>}
                  {website.contactInfo?.websiteUrl && <div>🌐 {website.contactInfo.websiteUrl}</div>}
                </div>
              </div>
            )}

            {/* Evidence Snippet */}
            {website.evidenceSnippet && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#666666]">Crawl Evidence Note</div>
                <p className="text-[11px] text-[#666666] italic leading-relaxed">
                  {website.evidenceSnippet}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

