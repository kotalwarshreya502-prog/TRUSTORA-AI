import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layers,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Calendar,
  X,
  FileCheck2,
  ScanLine
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    description: '',
    targetAudience: 'Enterprise IT Leaders and B2B CTOs',
    marketingChannel: 'Instagram, Website, Facebook, Email, Marathi Ad',
    language: 'English & Marathi',
  });
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCampaigns();
  }, [selectedStatus, searchQuery]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedStatus) params.status = selectedStatus;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/campaigns', { params });
      if (res.data.success) {
        setCampaigns(res.data.campaigns || []);
      }
    } catch (err) {
      console.warn('Fetch campaigns:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      const res = await api.post('/campaigns', newCampaign);
      if (res.data.success) {
        setShowCreateModal(false);
        navigate(`/dashboard/campaigns/${res.data.campaign._id}`);
      }
    } catch (err) {
      alert(err.message || 'Failed to create campaign');
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-[#E1F0E2] text-[#378748] border-[#C5E4C7]';
      case 'Changes_Requested':
        return 'bg-[#FFF7E8] text-[#E6A23C] border-[#FDE1B3]';
      case 'AI_Reviewed':
      case 'Recommended':
        return 'bg-[#F0ECF8] text-[#7764B8] border-[#B8AED4]';
      case 'Rejected':
        return 'bg-[#FDF0EE] text-[#D9534F] border-[#F8CBC8]';
      default:
        return 'bg-[#F8F8FA] text-[#666666] border-[#E3E3E7]';
    }
  };

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Campaign Management" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Campaigns ({campaigns.length})</h2>
              <span className="trustora-badge-purple">Pre-Publish Verification</span>
            </div>
            <p className="text-xs text-[#666666] mt-0.5">
              Multi-channel creative assets staged for deterministic rules, OCR, and AI brand review.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/dashboard/scan/new"
              className="px-4 py-2 rounded-xl bg-[#E1F0E2] hover:bg-[#C5E4C7] text-[#378748] font-bold text-xs flex items-center space-x-1.5 transition-all shadow-xs"
            >
              <ScanLine className="w-4 h-4" />
              <span>Scan Poster vs. Website</span>
            </Link>

            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center space-x-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ New Campaign</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search campaigns by name, channel, or audience..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8]"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
            {['', 'Draft', 'Submitted', 'AI_Reviewed', 'Changes_Requested', 'Recommended', 'Approved'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                  selectedStatus === status
                    ? 'bg-[#7764B8] text-white shadow-xs'
                    : 'bg-white text-[#666666] hover:text-[#171717] border border-[#E3E3E7]'
                }`}
              >
                {status ? status.replace(/_/g, ' ') : 'All Statuses'}
              </button>
            ))}
          </div>
        </div>

        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((camp) => (
            <div
              key={camp._id}
              className="trustora-card p-5 hover:border-[#B8AED4] transition-all flex flex-col justify-between space-y-4 shadow-card group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusBadge(camp.status)}`}>
                    {camp.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] font-mono text-[#666666]">
                    v{camp.currentVersion}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#171717] group-hover:text-[#7764B8] transition-colors line-clamp-1">
                    {camp.name}
                  </h3>
                  <p className="text-xs text-[#666666] mt-1.5 line-clamp-2">
                    {camp.description || 'Enterprise campaign staged for AI pre-publication brand verification.'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#666666]">Compliance Score</span>
                    <span className={`font-mono font-bold ${
                      camp.complianceScore >= 80 ? 'text-[#378748]' : 'text-[#D9534F]'
                    }`}>
                      {camp.complianceScore}%
                    </span>
                  </div>
                  <div className="w-full bg-[#E3E3E7] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        camp.complianceScore >= 80 ? 'bg-[#378748]' : 'bg-[#D9534F]'
                      }`}
                      style={{ width: `${camp.complianceScore}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-[11px] text-[#666666] space-y-1">
                  <div>Channels: <span className="font-semibold text-[#171717]">{camp.marketingChannel}</span></div>
                  <div>Audience: <span className="font-semibold text-[#171717]">{camp.targetAudience}</span></div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E3E3E7] flex items-center justify-between text-xs">
                {camp.prePublishGatePassed ? (
                  <span className="text-[10px] text-[#378748] flex items-center space-x-1 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Gate Passed</span>
                  </span>
                ) : (
                  <span className="text-[10px] text-[#D9534F] flex items-center space-x-1 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Gate Blocked</span>
                  </span>
                )}

                <Link
                  to={`/dashboard/campaigns/${camp._id}`}
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-[#7764B8] hover:text-[#6653A5]"
                >
                  <span>Open Campaign</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#E3E3E7] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E3E3E7]">
              <h3 className="text-base font-bold text-[#171717]">Create New Campaign</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-[#666666] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#171717] font-semibold mb-1">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={newCampaign.name}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  placeholder="e.g. Q4 Global Enterprise Launch"
                  className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div>
                <label className="block text-[#171717] font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newCampaign.description}
                  onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
                  placeholder="Goals, target launch dates, and key offerings..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Target Audience</label>
                  <input
                    type="text"
                    value={newCampaign.targetAudience}
                    onChange={(e) => setNewCampaign({ ...newCampaign, targetAudience: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Language</label>
                  <input
                    type="text"
                    value={newCampaign.language}
                    onChange={(e) => setNewCampaign({ ...newCampaign, language: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#171717] font-semibold mb-1">Marketing Channels</label>
                <input
                  type="text"
                  value={newCampaign.marketingChannel}
                  onChange={(e) => setNewCampaign({ ...newCampaign, marketingChannel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#E3E3E7]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle"
                >
                  {creating ? 'Creating...' : 'Initialize Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
