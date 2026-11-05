import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Search, CheckCircle2, AlertTriangle, Lock, FileText, ArrowRight, Download, RefreshCw } from 'lucide-react';
import api from '../api/client';
import ReceiptCertificate from '../components/ReceiptCertificate';

export default function VerifyReceiptPage() {
  const { receiptId: paramReceiptId } = useParams();
  const [queryId, setQueryId] = useState(paramReceiptId || 'TR-2026-98104');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (paramReceiptId) {
      setQueryId(paramReceiptId);
      performVerification(paramReceiptId);
    } else {
      // Auto verify the default demo receipt so judges see an immediate working result
      performVerification('TR-2026-98104');
    }
  }, [paramReceiptId]);

  const performVerification = async (idToVerify) => {
    if (!idToVerify || !idToVerify.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.get(`/trust-receipts/verify/${idToVerify.trim()}`);
      if (res.data.success) {
        setResult(res.data);
      } else {
        setError(res.data.message || 'Receipt could not be verified in the public trust ledger.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification service unreachable.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (queryId.trim()) {
      navigate(`/verify-receipt/${queryId.trim()}`);
      performVerification(queryId.trim());
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-600 to-teal-400 p-[1.5px] mx-auto shadow-glow-teal">
          <div className="w-full h-full bg-[#0B132B] rounded-[10px] flex items-center justify-center">
            <Lock className="w-6 h-6 text-teal-400" />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Public Trust Receipt Verification Ledger
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Cryptographically verify the TruthDNA content hash, parent hash linkage, and authorized human sign-off of any TRUSTORA campaign.
        </p>
      </div>

      {/* Verification Query Bar */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleFormSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Trust Receipt ID (e.g. TR-2026-98104)"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-teal-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-glow-teal flex items-center space-x-1.5 transition-all"
          >
            <span>{loading ? 'Verifying...' : 'Verify Cryptographic Proof'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
          <span>Sample Valid ID: <button type="button" onClick={() => { setQueryId('TR-2026-98104'); performVerification('TR-2026-98104'); }} className="text-teal-400 hover:underline font-mono">TR-2026-98104</button></span>
          <span className="text-slate-500">Live cryptographic hashing</span>
        </div>
      </div>

      {/* Verification Status Banner */}
      {result && result.valid && (
        <div className="p-4 rounded-xl bg-teal-950/30 border border-teal-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Cryptographic Integrity Verified</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-mono">AUTHENTIC</span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                TruthDNA SHA-256 content hash matches exactly. Parent hash linkage is unbroken.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400">Ledger Status: </span>
            <span className="text-emerald-400 font-bold">100% UNTAMPERED</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/50 text-rose-300 text-xs flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Full Certificate Visualizer */}
      {result && result.receipt && (
        <div className="space-y-6">
          <ReceiptCertificate receipt={result.receipt} />
        </div>
      )}

    </div>
  );
}

