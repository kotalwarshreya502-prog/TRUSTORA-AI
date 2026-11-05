import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Filter,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  History,
  FileText,
  Edit2,
  Trash2,
  Sparkles,
  X,
  Zap,
  CheckCircle2
} from 'lucide-react';
import Header from '../components/Header';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function KnowledgeBasePage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [rippleResult, setRippleResult] = useState(null);
  const [showRippleModal, setShowRippleModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'fact',
    content: '',
    normalizedValue: '',
    sourceDocName: 'TechNova_Global_Brand_Bible_v4.pdf',
    sourceReference: 'Section 1.2, Page 5',
    owner: 'Legal & Brand Compliance',
  });

  useEffect(() => {
    fetchKnowledgeBase();
  }, [selectedCategory, searchQuery]);

  const fetchKnowledgeBase = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/knowledge-base', { params });
      if (res.data.success) {
        setItems(res.data.items || []);
      }
    } catch (err) {
      console.warn('KB fetch:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editingItem) {
        res = await api.put(`/knowledge-base/${editingItem._id}`, formData);
        if (res.data.success) {
          if (res.data.rippleOutcomes && res.data.rippleOutcomes.flaggedCount > 0) {
            setRippleResult(res.data.rippleOutcomes);
            setShowRippleModal(true);
          }
        }
      } else {
        res = await api.post('/knowledge-base', formData);
      }
      setShowAddModal(false);
      setEditingItem(null);
      fetchKnowledgeBase();
    } catch (err) {
      alert(err.message || 'Operation failed');
    }
  };

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'pricing':
        return 'bg-[#FFF7E8] text-[#E6A23C] border-[#FDE1B3]';
      case 'claim':
        return 'bg-[#E1F0E2] text-[#378748] border-[#C5E4C7]';
      case 'glossary':
        return 'bg-[#F0ECF8] text-[#7764B8] border-[#B8AED4]';
      case 'logo':
        return 'bg-[#FDF0EE] text-[#D9534F] border-[#F8CBC8]';
      default:
        return 'bg-[#F8F8FA] text-[#666666] border-[#E3E3E7]';
    }
  };

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Approved Source of Truth" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-[#171717]">Knowledge Base & Claim Passports ({items.length})</h2>
              <span className="trustora-badge-purple">
                Single Source of Truth
              </span>
            </div>
            <p className="text-xs text-[#666666] mt-0.5">
              Every approved brand fact carries an immutable Claim Passport ID. Edits trigger the Fact Change Ripple.
            </p>
          </div>

          <button
            onClick={() => {
              setEditingItem(null);
              setFormData({
                title: '',
                category: 'fact',
                content: '',
                normalizedValue: '',
                sourceDocName: 'TechNova_Global_Brand_Bible_v4.pdf',
                sourceReference: 'Section 1.2',
                owner: 'Legal & Brand Compliance',
              });
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center space-x-1.5 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Approved Fact</span>
          </button>
        </div>

        {/* Fact Change Ripple Callout Banner */}
        <div className="p-4 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-start space-x-3 text-xs">
          <Zap className="w-4 h-4 text-[#7764B8] flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#7764B8] font-semibold">Fact Change Ripple System Active: </strong>
            <span className="text-[#171717]">
              When an approved price, spec claim, or forbidden term is updated, the engine scans all active campaigns across all channels and flags outdated assets for mandatory re-review.
            </span>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Claim Passports by ID, title, keyword, or document..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8]"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
            {['', 'pricing', 'claim', 'glossary', 'logo', 'compliance', 'guideline'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#7764B8] text-white'
                    : 'bg-white text-[#666666] hover:text-[#171717] border border-[#E3E3E7]'
                }`}
              >
                {cat ? cat.toUpperCase() : 'ALL CATEGORIES'}
              </button>
            ))}
          </div>
        </div>

        {/* Claim Passports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item._id}
              className="trustora-card p-5 hover:border-[#B8AED4] transition-all flex flex-col justify-between space-y-4 shadow-card"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] font-mono">
                    {item.claimPassportId}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getCategoryBadge(item.category)}`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] font-mono text-[#666666]">
                      v{item.version}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#171717] line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-[#171717] mt-2 p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] leading-relaxed font-sans">
                    {item.content}
                  </p>
                </div>

                {item.normalizedValue && (
                  <div className="p-2 rounded-xl bg-white border border-[#E3E3E7] text-[11px] font-mono">
                    <span className="text-[#666666] text-[10px] block font-semibold uppercase">NORMALIZED VALUE</span>
                    <span className="text-[#378748] font-bold">{item.normalizedValue}</span>
                  </div>
                )}

                <div className="text-[10px] text-[#666666] space-y-1 pt-1">
                  <div className="flex items-center space-x-1.5 truncate">
                    <FileText className="w-3 h-3 text-[#7764B8] flex-shrink-0" />
                    <span className="truncate">{item.sourceDocName} ({item.sourceReference})</span>
                  </div>
                  <div>Owner: <span className="font-semibold text-[#171717]">{item.owner}</span></div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E3E3E7] flex items-center justify-between text-xs">
                <span className="text-[10px] text-[#666666]">
                  Status: <strong className="text-[#378748]">{item.status}</strong>
                </span>
                <button
                  onClick={() => {
                    setEditingItem(item);
                    setFormData({
                      title: item.title,
                      category: item.category,
                      content: item.content,
                      normalizedValue: item.normalizedValue || '',
                      sourceDocName: item.sourceDocName,
                      sourceReference: item.sourceReference,
                      owner: item.owner,
                    });
                    setShowAddModal(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F8F8FA] hover:bg-[#F0ECF8] border border-[#E3E3E7] text-[#7764B8] font-semibold text-[11px] flex items-center space-x-1 transition-colors"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Update Fact</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* Add / Edit Fact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#E3E3E7] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E3E3E7]">
              <h3 className="text-base font-bold text-[#171717]">
                {editingItem ? 'Update Claim Passport Fact' : 'Add New Approved Fact'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#666666] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#171717] font-semibold mb-1">Fact Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Standard Enterprise Promotional Discount Cap"
                  className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  >
                    <option value="fact">Approved Fact</option>
                    <option value="pricing">Pricing & Commercial</option>
                    <option value="claim">Technical Claim</option>
                    <option value="glossary">Glossary / Vocabulary</option>
                    <option value="logo">Logo & Brandmark</option>
                    <option value="guideline">Brand Guideline</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Normalized Value</label>
                  <input
                    type="text"
                    value={formData.normalizedValue}
                    onChange={(e) => setFormData({ ...formData, normalizedValue: e.target.value })}
                    placeholder="e.g. 20% OFF or $299"
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#171717] font-semibold mb-1">Approved Description / Truth Content</label>
                <textarea
                  rows={3}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="The definitive approved truth statement..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Source Document</label>
                  <input
                    type="text"
                    value={formData.sourceDocName}
                    onChange={(e) => setFormData({ ...formData, sourceDocName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
                <div>
                  <label className="block text-[#171717] font-semibold mb-1">Citation Reference</label>
                  <input
                    type="text"
                    value={formData.sourceReference}
                    onChange={(e) => setFormData({ ...formData, sourceReference: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3E3E7] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#E3E3E7]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E3E3E7] text-xs text-[#666666]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle"
                >
                  {editingItem ? 'Save & Trigger Fact Ripple' : 'Save Approved Fact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fact Ripple Result Alert Modal */}
      {showRippleModal && rippleResult && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#B8AED4] p-6 shadow-xl space-y-4">
            <div className="w-10 h-10 rounded-full bg-[#F0ECF8] text-[#7764B8] flex items-center justify-center mx-auto">
              <Zap className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-[#171717]">Fact Change Ripple Triggered!</h3>
              <p className="text-xs text-[#666666]">
                The updated fact affected <strong className="text-[#D9534F]">{rippleResult.flaggedCount}</strong> existing campaign assets across your workspace.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] text-xs space-y-1 font-mono text-[11px]">
              <div>Ripple Target: <span className="font-bold text-[#7764B8]">{rippleResult.updatedPassportId}</span></div>
              <div>Assets Flagged: <span className="font-bold text-[#D9534F]">{rippleResult.flaggedCount}</span></div>
              <div>Status: <span className="text-[#E6A23C] font-semibold">Mandatory Re-Review Scheduled</span></div>
            </div>
            <button
              onClick={() => setShowRippleModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#7764B8] text-white text-xs font-semibold shadow-subtle"
            >
              Acknowledge & Continue
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
