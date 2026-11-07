import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Layers,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Lock,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  ArrowRight,
  RefreshCw,
  Sliders,
  History,
  Download,
  Check,
  X,
  FileCheck2,
} from 'lucide-react';
import Header from '../components/Header';
import ProofCardItem from '../components/ProofCardItem';
import IntentLockDiff from '../components/IntentLockDiff';
import ChannelMatrix from '../components/ChannelMatrix';
import ReceiptCertificate from '../components/ReceiptCertificate';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [assets, setAssets] = useState([]);
  const [proofCards, setProofCards] = useState([]);
  const [intentLocks, setIntentLocks] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'assets' | 'proofCards' | 'intentLock' | 'approvals' | 'receipt'
  const [loading, setLoading] = useState(true);
  const [runningReview, setRunningReview] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [workflowNote, setWorkflowNote] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newAsset, setNewAsset] = useState({
    name: '',
    channel: 'Instagram',
    assetType: 'text',
    rawContent: '',
  });

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const fetchCampaign = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/campaigns/${id}`);
      if (res.data.success) {
        setCampaign(res.data.campaign);
        setAssets(res.data.assets);
        setProofCards(res.data.proofCards);
        setIntentLocks(res.data.intentLocks);

        if (res.data.campaign.trustReceiptId) {
          fetchTrustReceipt(res.data.campaign.trustReceiptId);
        }
      }
    } catch (err) {
      console.warn('Fetch campaign detail:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrustReceipt = async (receiptId) => {
    try {
      const res = await api.get(`/trust-receipts/${receiptId}`);
      if (res.data.success) {
        setReceipt(res.data.receipt);
      }
    } catch (err) {
      console.warn('Receipt fetch:', err.message);
    }
  };

  // One-click Trigger: Run AI Brand Review
  const handleRunAiReview = async () => {
    try {
      setRunningReview(true);
      const res = await api.post(`/campaigns/${id}/run-ai-review`);
      if (res.data.success) {
        setCampaign(prev => ({
          ...prev,
          status: 'AI_Reviewed',
          complianceScore: res.data.complianceScore,
          criticalIssuesCount: res.data.criticalCount,
          prePublishGatePassed: res.data.criticalCount === 0,
        }));
        setProofCards(res.data.proofCards);
        setIntentLocks(res.data.intentLocks);
        setActiveTab('proofCards');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setRunningReview(false);
    }
  };

  // Workflow Action Handlers
  const handleWorkflowAction = async (actionEndpoint) => {
    try {
      setActionLoading(true);
      const res = await api.post(`/campaigns/${id}/${actionEndpoint}`, {
        comments: workflowNote,
        comment: workflowNote,
      });
      if (res.data.success) {
        if (actionEndpoint === 'approve' && res.data.trustReceipt) {
          setReceipt(res.data.trustReceipt);
          setActiveTab('receipt');
        }
        await fetchCampaign();
        setWorkflowNote('');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Add Asset Upload
  const handleAddAsset = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/campaigns/${id}/assets`, newAsset);
      if (res.data.success) {
        setAssets(prev => [...prev, res.data.asset]);
        setShowUploadModal(false);
        setNewAsset({ name: '', channel: 'Instagram', assetType: 'text', rawContent: '' });
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading || !campaign) {
    return (
      <div className="flex-1 pb-16">
        <Header title="Campaign Workspace" />
        <div className="p-12 text-center text-slate-400">Loading campaign architecture...</div>
      </div>
    );
  }

  const openCriticalCards = proofCards.filter(p => p.severity === 'Critical' && p.status === 'Open');

  return (
    <div className="flex-1 pb-16">
      <Header title={`Campaign: ${campaign.name}`} />

      <main className="max-w-7xl mx-auto px-6 pt-6 space-y-6">
        
        {/* Campaign Hero Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-4 shadow-card">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {campaign.status.replace(/_/g, ' ')}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Version v{campaign.currentVersion}
                </span>
                <span className="text-[10px] text-slate-400">
                  Target: {campaign.targetAudience}
                </span>
              </div>
              <h1 className="text-xl font-extrabold text-white">{campaign.name}</h1>
              <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
                {campaign.description}
              </p>
            </div>

            {/* Quick Actions / AI Review Button */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              <button
                onClick={handleRunAiReview}
                disabled={runningReview}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-glow-teal flex items-center space-x-2 transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>{runningReview ? 'Analyzing 15 Brand Tests...' : 'Run AI Brand Review'}</span>
              </button>

              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-1.5 transition-colors"
              >
                <UploadCloud className="w-4 h-4 text-brand-400" />
                <span>+ Upload Asset</span>
              </button>
            </div>
          </div>

          {/* Pre-Publish Gate Status Bar */}
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${
                campaign.prePublishGatePassed
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              }`}>
                {campaign.prePublishGatePassed ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <span className="font-bold text-white block">
                  Pre-Publish Gate: {campaign.prePublishGatePassed ? 'PASSED (Ready for Sign-off)' : 'BLOCKED'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {campaign.prePublishGatePassed
                    ? 'All critical proof cards remediated. Campaign complies with approved source of truth.'
                    : `${openCriticalCards.length} critical blocker(s) must be resolved or human-overridden before final approval.`}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4 font-mono text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">COMPLIANCE SCORE</span>
                <span className={`text-base font-bold ${
                  campaign.complianceScore >= 80 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {campaign.complianceScore}%
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">TOTAL PROOF CARDS</span>
                <span className="text-base font-bold text-white">{proofCards.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview & Matrix', icon: Sliders },
            { id: 'assets', label: `Assets (${assets.length})`, icon: Layers },
            { id: 'proofCards', label: `Proof Cards (${proofCards.length})`, icon: FileCheck2 },
            { id: 'intentLock', label: `Intent-Lock Studio (${intentLocks.length})`, icon: Sparkles },
            { id: 'approvals', label: 'Pre-Publish Approvals', icon: Lock },
            ...(campaign.trustReceiptId ? [{ id: 'receipt', label: 'Trust Receipt', icon: ShieldCheck }] : [])
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-brand-600 text-white shadow-glow-brand'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & CROSS-CHANNEL MATRIX */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <ChannelMatrix assets={assets} />

            {/* Quick Proof Cards Snapshot */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>Critical Proof Cards Flagged for this Campaign</span>
                <button onClick={() => setActiveTab('proofCards')} className="text-teal-400 hover:underline text-[11px] font-normal">
                  View Full Detail ({proofCards.length}) →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {proofCards.slice(0, 4).map(card => (
                  <ProofCardItem
                    key={card._id}
                    card={card}
                    onStatusUpdate={() => fetchCampaign()}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-FORMAT ASSETS VIEWER */}
        {activeTab === 'assets' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Multi-Format Campaign Deliverables</h3>
                <p className="text-xs text-slate-400">Inspecting Text, Images, PDF, and DOCX across marketing channels</p>
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold flex items-center space-x-1"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload Additional Asset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assets.map(asset => (
                <div key={asset._id} className="p-4 rounded-xl bg-[#0E1629] border border-slate-800 space-y-3 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-teal-300 font-mono">
                      {asset.channel}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {asset.assetType}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white truncate">{asset.name}</h4>

                  {/* Asset Preview */}
                  {asset.fileUrl && asset.assetType === 'image' && (
                    <div className="h-40 rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                      <img src={asset.fileUrl} alt={asset.name} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Text Content */}
                  <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-sans text-slate-300 max-h-32 overflow-y-auto leading-relaxed">
                    {asset.rawContent || asset.ocrExtractedText || 'No text extracted'}
                  </div>

                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
                    <span>Lang: {asset.language}</span>
                    <span className={asset.status === 'Valid' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                      Status: {asset.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PROOF CARDS */}
        {activeTab === 'proofCards' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Citation-Backed Proof Cards ({proofCards.length})</h3>
                <p className="text-xs text-slate-400">Every flag is anchored to an approved Claim Passport with confidence scoring.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {proofCards.map(card => (
                <ProofCardItem
                  key={card._id}
                  card={card}
                  onStatusUpdate={() => fetchCampaign()}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: INTENT-LOCK REWRITING STUDIO */}
        {activeTab === 'intentLock' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <span>Intent-Lock Rewriting Studio</span>
              </h3>
              <p className="text-xs text-slate-400 max-w-2xl">
                Surgically fixes incorrect facts, dates, and discounts while preserving the creator's voice, emotional hook, and conversion momentum.
              </p>
            </div>

            <div className="space-y-6">
              {intentLocks.length === 0 ? (
                <div className="p-12 text-center text-slate-400 bg-[#0E1629] rounded-2xl border border-slate-800">
                  Run AI Brand Review to generate Intent-Locked suggestions.
                </div>
              ) : (
                intentLocks.map(item => (
                  <IntentLockDiff
                    key={item._id}
                    item={item}
                    onActionTaken={() => fetchCampaign()}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: PRE-PUBLISH HUMAN APPROVAL WORKFLOW */}
        {activeTab === 'approvals' && (
          <div className="space-y-6 max-w-3xl">
            <div className="p-6 rounded-2xl bg-[#0E1629] border border-slate-800 space-y-5 shadow-card">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Lock className="w-5 h-5 text-teal-400" />
                  <span>Human-Controlled Pre-Publish Approval Gate</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Manifesto Rule: AI never auto-approves or publishes. Human review enforces accountability.
                </p>
              </div>

              {/* Status Stepper */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-2 font-bold">Formal Workflow State</span>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  {['Draft', 'Submitted', 'AI_Reviewed', 'Changes_Requested', 'Resubmitted', 'Recommended', 'Approved'].map((step, idx) => (
                    <React.Fragment key={step}>
                      <span className={`px-2 py-1 rounded ${
                        campaign.status === step
                          ? 'bg-brand-600 text-white font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {step.replace(/_/g, ' ')}
                      </span>
                      {idx < 6 && <span className="text-slate-600">→</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Blocker alert if critical issues remain */}
              {openCriticalCards.length > 0 && (
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/50 text-xs text-rose-300 space-y-1">
                  <div className="flex items-center space-x-2 font-bold">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Approval Gate BLOCKED ({openCriticalCards.length} Critical Issues)</span>
                  </div>
                  <p className="text-[11px] text-rose-200/80">
                    You cannot issue final approval while critical discrepancies exist. Please accept or edit the Intent-Lock suggestions in the Proof Cards tab first.
                  </p>
                </div>
              )}

              {/* Reviewer / Approver Notes */}
              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1">Human Reviewer / Signatory Comment</label>
                <textarea
                  rows={3}
                  value={workflowNote}
                  onChange={(e) => setWorkflowNote(e.target.value)}
                  placeholder="Enter governance notes, remediation requests, or approval sign-off details..."
                  className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              {/* Role Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
                <button
                  onClick={() => handleWorkflowAction('submit')}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Submit for Review
                </button>

                <button
                  onClick={() => handleWorkflowAction('request-changes')}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                >
                  Request Changes
                </button>

                <button
                  onClick={() => handleWorkflowAction('recommend')}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold"
                >
                  Recommend for Approval
                </button>

                <button
                  onClick={() => handleWorkflowAction('approve')}
                  disabled={actionLoading || openCriticalCards.length > 0}
                  className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all ${
                    openCriticalCards.length > 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 shadow-glow-teal'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Final Approval & Issue Trust Receipt</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: TRUST RECEIPT */}
        {activeTab === 'receipt' && receipt && (
          <div className="space-y-6">
            <ReceiptCertificate receipt={receipt} />
          </div>
        )}

      </main>

      {/* Upload Asset Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="max-w-md w-full bg-[#0E1629] border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <UploadCloud className="w-5 h-5 text-teal-400" />
                <span>Upload Campaign Asset</span>
              </h3>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAsset} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Asset Name / Title</label>
                <input
                  type="text"
                  required
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  placeholder="e.g. Instagram_Story_Promo.png"
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Channel</label>
                  <select
                    value={newAsset.channel}
                    onChange={(e) => setNewAsset({ ...newAsset, channel: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Website">Website</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Email">Email</option>
                    <option value="Marathi Ad">Marathi Ad (मराठी)</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Asset Format</label>
                  <select
                    value={newAsset.assetType}
                    onChange={(e) => setNewAsset({ ...newAsset, assetType: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="text">Text Copy</option>
                    <option value="image">Image (PNG/JPG)</option>
                    <option value="pdf">PDF Document</option>
                    <option value="docx">DOCX Brief</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Ad Copy / Extracted Text</label>
                <textarea
                  rows={4}
                  required
                  value={newAsset.rawContent}
                  onChange={(e) => setNewAsset({ ...newAsset, rawContent: e.target.value })}
                  placeholder="Paste marketing copy, headline, discount claims, and CTA..."
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold shadow-glow-teal"
                >
                  Attach Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

