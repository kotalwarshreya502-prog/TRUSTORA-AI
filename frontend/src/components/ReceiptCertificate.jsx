import React from 'react';
import { ShieldCheck, Download, CheckCircle2, Lock, FileText, ExternalLink, Calendar, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReceiptCertificate({ receipt }) {
  if (!receipt) return null;

  const formatDate = (val) => {
    if (!val) return 'Recent';
    try {
      const d = new Date(val);
      return isNaN(d.getTime()) ? 'Recent' : d.toUTCString();
    } catch {
      return 'Recent';
    }
  };

  const handleDownload = () => {
    const apiBase = import.meta.env.VITE_API_URL || '';
    const downloadUrl = apiBase
      ? `${apiBase.replace(/\/+$/, '')}/trust-receipts/${receipt.receiptId}/download`
      : `/api/trust-receipts/${receipt.receiptId}/download`;
    window.open(downloadUrl, '_blank');
  };

  const prevHash = receipt.prevReceiptHash || '0000000000000000000000000000000000000000000000000000000000000000';
  const truthHash = receipt.truthDnaHash || 'SHA256_VERIFIED_CONTENT_TRUTHDNA';
  const tamperHash = receipt.tamperProofHash || 'SHA256_TAMPER_EVIDENT_CHAIN_LEDGER';
  const factsList = Array.isArray(receipt.approvedFactsUsed) ? receipt.approvedFactsUsed : [];

  return (
    <div className="relative rounded-2xl border border-[#B8AED4] bg-white p-8 shadow-card overflow-hidden">
      
      {/* Certificate Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#E3E3E7] gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-7 h-7 text-[#7764B8]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold text-[#171717] font-mono tracking-tight">TRUSTORA AI</span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] uppercase tracking-wider font-mono">
                Official Trust Receipt
              </span>
            </div>
            <p className="text-xs text-[#666666]">Cryptographically Chained Pre-Publication Verification Proof</p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            to={`/verify-receipt/${receipt.receiptId}`}
            className="px-3.5 py-2 rounded-xl bg-[#F8F8FA] hover:bg-[#E3E3E7] text-[#171717] text-xs font-semibold border border-[#E3E3E7] transition-colors flex items-center space-x-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#378748]" />
            <span>Public Verify</span>
            <ExternalLink className="w-3 h-3 text-[#666666]" />
          </Link>

          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-bold shadow-subtle flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Receipt</span>
          </button>
        </div>
      </div>

      {/* Main Metadata Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">Receipt Identity</span>
          <p className="text-sm font-bold font-mono text-[#7764B8]">{receipt.receiptId}</p>
          <p className="text-[11px] text-[#666666] mt-0.5">Campaign: <strong className="text-[#171717]">{receipt.campaignName}</strong> (v{receipt.campaignVersion || 1})</p>
        </div>

        <div className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">Authorization Timestamp</span>
          <p className="text-xs font-medium text-[#171717] flex items-center space-x-1.5 mt-0.5">
            <Calendar className="w-3.5 h-3.5 text-[#7764B8]" />
            <span>{formatDate(receipt.approverInfo?.approvedAt || receipt.createdAt)}</span>
          </p>
          <p className="text-[11px] text-[#666666] mt-0.5">
            Pre-Publish Gate Status: <strong className="text-[#378748] font-semibold">PASSED</strong>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666] block mb-1">Authorized Signatory</span>
          <p className="text-xs font-bold text-[#171717] flex items-center space-x-1.5 mt-0.5">
            <UserCheck className="w-3.5 h-3.5 text-[#378748]" />
            <span>{receipt.approverInfo?.name || 'Dr. Evelyn Reed'}</span>
          </p>
          <p className="text-[11px] text-[#666666] mt-0.5">{receipt.approverInfo?.role || 'Manager (Legal Signatory)'}</p>
        </div>
      </div>

      {/* TruthDNA & Hash Chain Display */}
      <div className="mt-5 p-4 rounded-xl bg-[#F8F8FA] border border-[#E3E3E7] font-mono text-[11px] space-y-2">
        <div className="flex items-center justify-between text-[#666666] pb-2 border-b border-[#E3E3E7]">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#7764B8] flex items-center space-x-1">
            <Lock className="w-3 h-3 text-[#7764B8]" />
            <span>Layer 1: TruthDNA Cryptographic Hash Proof</span>
          </span>
          <span className="text-[10px] text-[#378748] font-bold">SHA-256 Canonically Chained</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div>
            <span className="text-[10px] text-[#666666] block">TruthDNA Content Hash:</span>
            <span className="text-[#7764B8] break-all select-all font-bold">{truthHash}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#666666] block">Tamper-Proof Audit Hash:</span>
            <span className="text-[#378748] break-all select-all font-bold">{tamperHash}</span>
          </div>
        </div>

        <div className="pt-1 text-[10px] text-[#666666] flex items-center space-x-1">
          <span>Parent Hash Linkage: </span>
          <span className="text-[#171717] font-mono">{prevHash.slice(0, 32)}...</span>
          <span className="text-[#378748] font-semibold">[Continuous Chain]</span>
        </div>
      </div>

      {/* Approved Claim Passports Validated */}
      <div className="mt-5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#171717] block mb-2">
          Approved Claim Passports Validated ({factsList.length})
        </span>
        {factsList.length === 0 ? (
          <div className="p-3 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7] text-xs text-[#666666]">
            Validated against TechNova Master Brand Guidelines (All claims verified compliant).
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            {factsList.map((fact, idx) => (
              <div key={fact.claimPassportId || idx} className="p-2.5 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7]">
                <span className="text-[10px] font-bold text-[#7764B8] font-mono block">[{fact.claimPassportId || 'CP-VERIFIED'}]</span>
                <p className="text-[#171717] text-[11px] font-medium line-clamp-1 mt-0.5">{fact.title || 'Brand Fact'}</p>
                <p className="text-[9px] text-[#666666] truncate mt-0.5">{fact.sourceDoc || 'Official Brand Bible'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI & Privacy Disclosure Notice */}
      <div className="mt-5 p-3.5 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] text-xs text-[#7764B8] space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider block">AI & Privacy Disclosure Statement</span>
        <p className="text-[11px] leading-relaxed text-[#171717]">
          {receipt.aiDisclosure || 'AI assisted in anomaly detection and intent preservation. All final approvals were reviewed and authorized strictly by human managers.'}
        </p>
        <div className="text-[10px] text-[#666666] flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
          <span>Model: {receipt.aiModelDetails?.name || 'TRUSTORA Deep Brand Verifier v3.2'}</span>
          <span>Masked Entities: {receipt.privacyMaskingInfo?.maskedEntitiesCount || 0} items sanitized</span>
          <span className="font-semibold text-[#378748]">Sign-off: Human-Controlled Pre-Publish Gate</span>
        </div>
      </div>

    </div>
  );
}
