import React, { useState, useEffect } from 'react';
import {
  ScrollText,
  ShieldCheck,
  Search,
  Download,
  ExternalLink,
  CheckCircle2,
  Lock,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import ReceiptCertificate from '../components/ReceiptCertificate';
import api from '../api/client';

export default function TrustReceiptsPage() {
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchReceipts();
  }, []);

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/trust-receipts');
      if (res.data.success) {
        setReceipts(res.data.receipts);
        if (res.data.receipts.length > 0) {
          setSelectedReceipt(res.data.receipts[0]);
        }
      }
    } catch (err) {
      console.warn('Fetch receipts:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredReceipts = receipts.filter(r => {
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
    <div className="flex-1 pb-16">
      <Header title="Tamper-Evident Trust Receipts" />

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        
        {/* Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#111A33] via-slate-900 to-[#0A1024] border border-slate-800 space-y-2 shadow-card">
          <div className="flex items-center space-x-2">
            <ScrollText className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-bold text-white">Signature Innovation #3: Trust Receipts</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Cryptographically Chained Proof
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            Issued exclusively upon human managerial approval of a compliant campaign. Each receipt records TruthDNA SHA-256 content hashes, Claim Passports used, AI disclosure statements, and tamper-evident parent hash chaining.
          </p>
        </div>

        {/* Ledger & Certificate Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Receipts Sidebar List (1 col) */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Receipt ID..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0E1629] border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
              {filteredReceipts.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-[#0E1629] rounded-xl border border-slate-800">
                  {loading ? 'Loading receipts...' : 'No Trust Receipts yet. Approve a compliance scan to generate a receipt.'}
                </div>
              ) : filteredReceipts.map(rec => (
                <div
                  key={rec._id}
                  onClick={() => setSelectedReceipt(rec)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedReceipt?._id === rec._id
                      ? 'bg-brand-900/20 border-teal-500/50 shadow-glow-teal'
                      : 'bg-[#0E1629] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-teal-300">{rec.receiptId}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      SEALED
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1 line-clamp-1">{rec.campaignName}</h4>
                  <div className="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
                    <span>Approver: {rec.approverInfo?.name || 'Admin'}</span>
                    <span>{rec.complianceScore ? `${rec.complianceScore}%` : (rec.campaignVersion ? `v${rec.campaignVersion}` : '')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* ↑ closes sidebar <div className="space-y-3"> opened at line 79 */}

          {/* Certificate View (2 cols) */}
          <div className="lg:col-span-2">
            {selectedReceipt ? (
              <ReceiptCertificate receipt={selectedReceipt} />
            ) : (
              <div className="p-12 text-center text-slate-400 bg-[#0E1629] rounded-2xl border border-slate-800">
                Select a Trust Receipt to inspect its cryptographic certificate.
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
}

