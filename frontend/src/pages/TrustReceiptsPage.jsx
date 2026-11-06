import React, { useState, useEffect } from 'react';
import {
  ScrollText,
  ShieldCheck,
  Search,
  Download,
  ExternalLink,
  CheckCircle2,
  Lock,
  Calendar,
  AlertCircle,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import ReceiptCertificate from '../components/ReceiptCertificate';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TrustReceiptsPage() {
  const { user } = useAuth();
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchReceipts();
  }, []);

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/trust-receipts');
      if (res.data?.success) {
        const list = Array.isArray(res.data.receipts) ? res.data.receipts : [];
        setReceipts(list);
        if (list.length > 0) {
          setSelectedReceipt(list[0]);
        } else {
          setSelectedReceipt(null);
        }
      } else {
        setError(res.data?.message || 'Failed to fetch receipts');
      }
    } catch (err) {
      console.warn('Fetch receipts error:', err.message);
      setError(err.response?.data?.message || err.message || 'Unable to connect to Trust Receipts ledger.');
    } finally {
      setLoading(false);
    }
  };

  const filteredReceipts = receipts.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (r.receiptId || '').toLowerCase().includes(q) ||
      (r.campaignName || '').toLowerCase().includes(q) ||
      (r.companyName || '').toLowerCase().includes(q) ||
      (r.approverInfo?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 pb-16 bg-[#F8F8FA]">
      <Header title="Tamper-Evident Trust Receipts" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-white border border-[#E3E3E7] shadow-card space-y-2">
          <div className="flex items-center space-x-2">
            <ScrollText className="w-5 h-5 text-[#7764B8]" />
            <h2 className="text-xl font-bold text-[#171717]">Verifiable Trust Receipts Ledger</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-bold">
              Cryptographically Chained Proof
            </span>
          </div>
          <p className="text-xs text-[#666666] leading-relaxed max-w-3xl">
            Issued exclusively upon human Manager final approval of a compliant campaign. Each receipt records TruthDNA SHA-256 content hashes, Claim Passports used, AI disclosure statements, and tamper-evident parent hash chaining.
          </p>
        </div>

        {/* Error Notice with Retry */}
        {error && (
          <div className="p-4 rounded-xl bg-[#FDF0EE] border border-[#F8CBC8] text-[#D9534F] text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchReceipts}
              className="px-3 py-1 rounded-lg bg-white border border-[#F8CBC8] text-xs font-semibold hover:bg-[#FDF0EE] flex items-center space-x-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Main Content Area */}
        {loading ? (
          <div className="p-16 text-center text-[#666666] text-xs bg-white rounded-2xl border border-[#E3E3E7] space-y-2">
            <div className="w-7 h-7 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p>Loading cryptographic Trust Receipts...</p>
          </div>
        ) : receipts.length === 0 ? (
          /* Empty State for Creator or New Organization */
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E3E3E7] shadow-card max-w-2xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center mx-auto shadow-xs text-[#7764B8]">
              <ScrollText className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">No Trust Receipts Issued Yet</h3>
            <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">
              {user?.role === 'Creator'
                ? 'When an authorized Manager approves your submitted campaign, an immutable, cryptographically sealed Trust Receipt will appear here.'
                : 'Trust Receipts are generated exclusively when an authorized Manager gives final pre-publication approval to a compliant campaign.'}
            </p>
            {user?.role === 'Creator' && (
              <div className="pt-2">
                <Link
                  to="/dashboard/scan/new"
                  className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Submit Campaign for Review</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          /* Ledger & Certificate Split View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Receipts Sidebar List (1 col) */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Receipt ID or Campaign..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs placeholder-[#666666]/60 focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div className="space-y-2.5 max-h-[620px] overflow-y-auto">
                {filteredReceipts.length === 0 ? (
                  <div className="p-8 text-center text-[#666666] text-xs bg-white rounded-xl border border-[#E3E3E7]">
                    No receipts match your search filter.
                  </div>
                ) : (
                  filteredReceipts.map((rec) => (
                    <div
                      key={rec._id || rec.receiptId}
                      onClick={() => setSelectedReceipt(rec)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        selectedReceipt?._id === rec._id || selectedReceipt?.receiptId === rec.receiptId
                          ? 'bg-[#F0ECF8]/70 border-[#7764B8] shadow-subtle'
                          : 'bg-white border-[#E3E3E7] hover:border-[#B8AED4]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#7764B8]">{rec.receiptId}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]">
                          SEALED
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#171717] mt-1 line-clamp-1">{rec.campaignName || 'Campaign'}</h4>
                      <div className="text-[10px] text-[#666666] mt-2 flex items-center justify-between">
                        <span>Signatory: {rec.approverInfo?.name || 'Manager'}</span>
                        <span className="font-mono font-bold text-[#378748]">
                          {rec.complianceScore ? `${rec.complianceScore}%` : 'v1'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Certificate View (2 cols) */}
            <div className="lg:col-span-2">
              {selectedReceipt ? (
                <ReceiptCertificate receipt={selectedReceipt} />
              ) : (
                <div className="p-12 text-center text-[#666666] text-xs bg-white rounded-2xl border border-[#E3E3E7]">
                  Select a Trust Receipt to inspect its cryptographic certificate.
                </div>
              )}
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
