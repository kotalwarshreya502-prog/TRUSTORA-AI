import React from 'react';
import { ShieldCheck, Download, CheckCircle2, Lock, FileText, ExternalLink, Calendar, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReceiptCertificate({ receipt }) {
  if (!receipt) return null;

  const handleDownload = () => {
    window.open(`/api/trust-receipts/${receipt.receiptId}/download`, '_blank');
  };

  return (
    <div className="relative rounded-2xl border-2 border-teal-500/40 bg-gradient-to-b from-[#0F1A36] to-[#070D1F] p-8 shadow-2xl overflow-hidden">
      
      {/* Decorative Watermark & Grid */}
      <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute left-0 bottom-0 -translate-x-12 translate-y-12 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Certificate Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-700/80 gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-600 via-teal-500 to-teal-400 p-[2px] shadow-glow-teal">
            <div className="w-full h-full bg-[#0B132B] rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-teal-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold text-white font-mono tracking-tight">TRUSTORA AI</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40 uppercase tracking-wider font-mono">
                Official Trust Receipt
              </span>
            </div>
            <p className="text-xs text-slate-400">Cryptographically Chained Pre-Publication Verification Proof</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to={`/verify-receipt/${receipt.receiptId}`}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Public Verify</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </Link>

          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-bold shadow-glow-teal flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Receipt</span>
          </button>
        </div>
      </div>

      {/* Main Metadata Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Receipt Identity</span>
          <p className="text-sm font-bold text-white font-mono text-teal-300">{receipt.receiptId}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Campaign: {receipt.campaignName} (v{receipt.campaignVersion})</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Authorization Timestamp</span>
          <p className="text-xs font-medium text-white flex items-center space-x-1.5 mt-0.5">
            <Calendar className="w-3.5 h-3.5 text-brand-400" />
            <span>{new Date(receipt.approverInfo?.approvedAt || receipt.createdAt).toUTCString()}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Pre-Publish Gate Status: <strong className="text-teal-400 font-semibold">PASSED</strong></p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Authorized Signatory</span>
          <p className="text-xs font-bold text-white flex items-center space-x-1.5 mt-0.5">
            <UserCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>{receipt.approverInfo?.name}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{receipt.approverInfo?.role}</p>
        </div>
      </div>

      {/* TruthDNA & Hash Chain Display */}
      <div className="mt-5 p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 font-mono text-[11px] space-y-2">
        <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-teal-300 flex items-center space-x-1">
            <Lock className="w-3 h-3 text-teal-400" />
            <span>Layer 1: TruthDNA Cryptographic Hash Proof</span>
          </span>
          <span className="text-[10px] text-slate-400">SHA-256 Canonically Chained</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div>
            <span className="text-[10px] text-slate-400 block">TruthDNA Content Hash:</span>
            <span className="text-teal-300 break-all select-all">{receipt.truthDnaHash}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Tamper-Proof Audit Hash:</span>
            <span className="text-brand-300 break-all select-all">{receipt.tamperProofHash}</span>
          </div>
        </div>

        <div className="pt-1 text-[10px] text-slate-400 flex items-center space-x-1">
          <span>Parent Hash Linkage: </span>
          <span className="text-slate-300 font-mono">{receipt.prevReceiptHash.slice(0, 32)}...</span>
          <span className="text-teal-400 font-semibold">[Continuous Chain]</span>
        </div>
      </div>

      {/* Approved Claim Passports Validated */}
      <div className="mt-5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-2">
          Approved Claim Passports Validated ({receipt.approvedFactsUsed?.length || 0})
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          {receipt.approvedFactsUsed?.map((fact) => (
            <div key={fact.claimPassportId} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-bold text-brand-400 font-mono block">[{fact.claimPassportId}]</span>
              <p className="text-slate-200 text-[11px] font-medium line-clamp-1 mt-0.5">{fact.title}</p>
              <p className="text-[9px] text-slate-400 truncate mt-0.5">{fact.sourceDoc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI & Privacy Disclosure Notice */}
      <div className="mt-5 p-3.5 rounded-xl bg-brand-950/20 border border-brand-500/30 text-xs text-brand-200 space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300 block">AI & Privacy Disclosure Statement</span>
        <p className="text-[11px] leading-relaxed text-slate-300">
          {receipt.aiDisclosure}
        </p>
        <div className="text-[10px] text-slate-400 flex items-center space-x-4 pt-1">
          <span>Model: {receipt.aiModelDetails?.name}</span>
          <span>Masked Entities: {receipt.privacyMaskingInfo?.maskedEntitiesCount} items sanitized</span>
          <span>Sign-off: Human-Controlled Pre-Publish</span>
        </div>
      </div>

    </div>
  );
}

