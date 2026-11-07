import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Globe,
  UploadCloud,
  FileImage,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Building2,
  FileText,
  Search,
  Eye,
  Loader2
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const VIOLATIONS_PRESET_POSTER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#131921"/>
        <stop offset="50%" stop-color="#232f3e"/>
        <stop offset="100%" stop-color="#FF9900"/>
      </linearGradient>
    </defs>
    <rect width="800" height="1000" fill="url(#bg)"/>
    <rect x="40" y="40" width="720" height="920" rx="20" fill="#ffffff" fill-opacity="0.05" stroke="#FF9900" stroke-width="3"/>
    <text x="400" y="160" font-family="Arial, sans-serif" font-size="48" font-weight="900" fill="#FF9900" text-anchor="middle">amazon</text>
    <text x="400" y="240" font-family="Arial, sans-serif" font-size="34" font-weight="bold" fill="#ffffff" text-anchor="middle">GREAT INDIAN FESTIVAL</text>
    <rect x="120" y="290" width="560" height="90" rx="15" fill="#FF9900"/>
    <text x="400" y="350" font-family="Arial, sans-serif" font-size="36" font-weight="900" fill="#111111" text-anchor="middle">UP TO 80% OFF</text>
    <text x="400" y="440" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">On Smartphones, Laptops &amp; Appliances!</text>
    <rect x="150" y="480" width="500" height="60" rx="10" fill="#ffffff" fill-opacity="0.15"/>
    <text x="400" y="520" font-family="Arial, sans-serif" font-size="20" fill="#FFD814" text-anchor="middle">10% Instant Discount on SBI Cards</text>
    <text x="400" y="600" font-family="Arial, sans-serif" font-size="20" fill="#ffffff" text-anchor="middle">Fast Delivery with Prime | 7-Day Replacement</text>
    <rect x="250" y="680" width="300" height="70" rx="35" fill="#FFD814"/>
    <text x="400" y="725" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#111111" text-anchor="middle">Shop Now</text>
    <text x="400" y="820" font-family="Arial, sans-serif" font-size="14" fill="#aaaaaa" text-anchor="middle">www.amazon.in | Customer Support: 1800-3000-9009</text>
    <text x="400" y="880" font-family="Arial, sans-serif" font-size="12" fill="#888888" text-anchor="middle">*Terms &amp; conditions apply. Limited period festival offer.</text>
  </svg>`
)}`;

const CLEAN_PRESET_POSTER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <defs>
      <linearGradient id="cleanbg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4A3B79"/>
        <stop offset="50%" stop-color="#7764B8"/>
        <stop offset="100%" stop-color="#9C8CD9"/>
      </linearGradient>
    </defs>
    <rect width="800" height="1000" fill="url(#cleanbg)"/>
    <rect x="40" y="40" width="720" height="920" rx="20" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-width="2"/>
    <text x="400" y="200" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#ffffff" text-anchor="middle">OFFICIAL CAMPAIGN</text>
    <text x="400" y="270" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#E1F0E2" text-anchor="middle">Brand Compliant Creative</text>
    <rect x="180" y="340" width="440" height="80" rx="15" fill="#ffffff"/>
    <text x="400" y="392" font-family="Arial, sans-serif" font-size="30" font-weight="900" fill="#7764B8" text-anchor="middle">UP TO 20% OFF</text>
    <text x="400" y="480" font-family="Arial, sans-serif" font-size="20" fill="#ffffff" text-anchor="middle">Authorized Brand Identity &amp; Catalog Alignment</text>
    <text x="400" y="550" font-family="Arial, sans-serif" font-size="16" fill="#F0ECF8" text-anchor="middle">Verified Against Official Domain Registry</text>
  </svg>`
)}`;

export default function NewComplianceScanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pollRef = useRef(null);

  const [companyName, setCompanyName] = useState('TechNova Global');
  const [websiteUrl, setWebsiteUrl] = useState('https://technova.io');
  const [campaignName, setCampaignName] = useState('Q4 Global Enterprise Launch');
  const [campaignDescription, setCampaignDescription] = useState('Multi-channel pre-publication advertising poster review against official website.');
  const [samplePresetKey, setSamplePresetKey] = useState('');
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }
    };
  }, []);

  const steps = [
    'Uploading poster and creating scan record...',
    'Fetching official website data...',
    'Running OCR on advertising poster...',
    'Performing AI brand compliance comparison...',
    'Saving results and generating Proof Cards...',
  ];

  const handleWebsiteUrlChange = (e) => {
    const val = e.target.value;
    setWebsiteUrl(val);
    try {
      const parsed = new URL(val.startsWith('http') ? val : `https://${val}`);
      const domainParts = parsed.hostname.replace(/^www\./, '').split('.');
      if (domainParts[0] && domainParts[0].length >= 3) {
        const rawBrand = domainParts[0];
        const inferred = rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1);
        if (!companyName || companyName === 'TechNova Global' || companyName === 'Flipkart' || companyName === 'Amazon' || companyName === 'Myntra') {
          setCompanyName(inferred);
        }
      }
    } catch {}
  };

  const processSelectedFile = (file) => {
    if (!file) return;
    setPosterFile(file);
    setSamplePresetKey('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setPosterPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    processSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processSelectedFile(file);
    }
  };

  const handleSelectPreset = (key) => {
    setSamplePresetKey(key);
    setPosterFile(null);
    if (key === 'clean') {
      setPosterPreview(CLEAN_PRESET_POSTER);
      setCampaignName(`${companyName || 'Brand'} Clean Compliant Creative`);
    } else {
      setPosterPreview(VIOLATIONS_PRESET_POSTER);
      setCampaignName(`${companyName || 'Brand'} Promo (Intentional Mismatches)`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!companyName.trim() || !websiteUrl.trim() || !campaignName.trim()) {
      setError('Please provide Company Name, Official Website URL, and Campaign Name.');
      return;
    }

    if (!posterFile && !samplePresetKey && !posterPreview) {
      setError('Please upload an advertising poster file (PNG, JPG, JPEG, WEBP, or PDF) or choose a demo evaluation preset below.');
      return;
    }

    setLoading(true);
    setScanStep(0);
    setProcessingStep(steps[0]);

    try {
      const formData = new FormData();
      formData.append('companyName', companyName);
      formData.append('websiteUrl', websiteUrl);
      formData.append('campaignName', campaignName);
      formData.append('campaignDescription', campaignDescription);
      
      // Strict isolation between uploaded files and demo presets
      if (posterFile) {
        formData.append('posterFile', posterFile);
        formData.append('posterFileName', posterFile.name);
        if (posterPreview) {
          formData.append('posterUrl', posterPreview);
        }
        formData.append('samplePresetKey', '');
        formData.append('isDemoPreset', 'false');
      } else if (samplePresetKey) {
        formData.append('posterUrl', posterPreview);
        formData.append('samplePresetKey', samplePresetKey);
        formData.append('isDemoPreset', 'true');
      } else if (posterPreview) {
        formData.append('posterUrl', posterPreview);
        formData.append('posterFileName', 'uploaded_poster.png');
        formData.append('samplePresetKey', '');
        formData.append('isDemoPreset', 'false');
      }

      // This now returns IMMEDIATELY with scanId (async processing begins in background)
      const res = await api.post('/scans/submit', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!res.data.success || !res.data.scan) {
        throw new Error(res.data.message || 'Scan creation failed');
      }

      const { scanId } = res.data.scan;
      setProcessingStep('Scan created. Background analysis in progress...');
      setScanStep(1);

      // Poll for status every 3 seconds until COMPLETED or FAILED
      let attempts = 0;
      const maxAttempts = 40; // 2 minutes max

      const statusStepMap = {
        PENDING: 0,
        CRAWLING: 1,
        EXTRACTING: 2,
        ANALYZING: 3,
        COMPLETED: 4,
        PARTIALLY_COMPLETED: 4,
        FAILED: 4,
      };

      const stepMessages = {
        PENDING: 'Analysis queued...',
        CRAWLING: 'Fetching official website brand data...',
        EXTRACTING: 'Running OCR on advertising poster...',
        ANALYZING: 'AI comparing website vs poster...',
        COMPLETED: 'Analysis complete! Loading results...',
        PARTIALLY_COMPLETED: 'Partial analysis complete. Loading results...',
        FAILED: 'Analysis encountered issues.',
      };

      pollRef.current = setInterval(async () => {
        attempts++;

        if (attempts > maxAttempts) {
          clearInterval(pollRef.current);
          // Navigate anyway — partial results available
          navigate(`/dashboard/scans/${scanId}`);
          return;
        }

        try {
          const statusRes = await api.get(`/scans/${scanId}/status`);
          if (statusRes.data.success) {
            const { processingStatus, processingStep: backendStep } = statusRes.data;

            const stepIdx = statusStepMap[processingStatus] ?? 0;
            setScanStep(stepIdx);
            setProcessingStep(stepMessages[processingStatus] || backendStep || 'Processing...');

            if (['COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED'].includes(processingStatus)) {
              clearInterval(pollRef.current);
              setTimeout(() => {
                navigate(`/dashboard/scans/${scanId}`);
              }, 800);
            }
          }
        } catch {
          // Poll error — keep trying
        }
      }, 3000);

    } catch (err) {
      clearInterval(pollRef.current);
      const msg =
        err?.response?.data?.message ||
        (err?.code === 'ERR_NETWORK' ? 'Backend server is unavailable. Please ensure the backend is running on port 5001.' : null) ||
        err?.message ||
        'Scan submission failed. Please check network and try again.';
      setError(msg);
      setLoading(false);
      setScanStep(0);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E3E3E7] gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-[#171717]">New Brand Compliance Scan</h1>
            <span className="trustora-badge-purple">
              WEBSITE VS. POSTER
            </span>
          </div>
          <p className="text-xs text-[#666666] mt-1">
            Analyze official company website intelligence against advertising posters to detect brand mismatches before publication.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-[#666666]">Authorized Submitter:</span>
          <span className="trustora-badge-green font-semibold">
            {user?.name || 'Creator'} ({user?.role || 'Creator'})
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FDF0EE] border border-[#F8CBC8] text-[#D9534F] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Form Inputs */}
        <div className="lg:col-span-2 space-y-5">
          
          <div className="trustora-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-[#7764B8]" />
              <span>Company & Official Website Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#171717] font-semibold mb-1">Company / Brand Name</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. TechNova Global"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#171717] font-semibold mb-1">Official Website URL</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
                  <input
                    type="url"
                    required
                    value={websiteUrl}
                    onChange={handleWebsiteUrlChange}
                    placeholder="https://www.flipkart.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs focus:outline-none focus:border-[#7764B8]"
                  />
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[#666666] bg-[#F8F8FA] p-2.5 rounded-xl border border-[#E3E3E7] flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#378748] flex-shrink-0" />
              <span>
                Backend crawler fetches public DOM metadata, official logos, pricing schedules, disclaimers, and contact addresses securely.
              </span>
            </div>
          </div>

          <div className="trustora-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#7764B8]" />
              <span>Campaign & Poster Details</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#171717] font-semibold mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g. Q4 Global Enterprise Launch"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>

              <div>
                <label className="block text-[#171717] font-semibold mb-1">Campaign Description (Optional)</label>
                <textarea
                  rows={2}
                  value={campaignDescription}
                  onChange={(e) => setCampaignDescription(e.target.value)}
                  placeholder="Target audience, intended media placement, marketing goals..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E3E3E7] text-[#171717] text-xs focus:outline-none focus:border-[#7764B8]"
                />
              </div>
            </div>

            {/* Poster Upload Area */}
            <div>
              <label className="block text-[#171717] font-semibold mb-1.5 text-xs">Upload Advertising Poster</label>
              <div
                onDragOver={handleDragOver}
                onDragEnter={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center space-y-2 transition-all ${
                  isDragging
                    ? 'border-[#7764B8] bg-[#F0ECF8]'
                    : 'border-[#E3E3E7] hover:border-[#7764B8] bg-[#F8F8FA]'
                }`}
              >
                <UploadCloud className={`w-8 h-8 mx-auto transition-colors ${isDragging ? 'text-[#6653A5] scale-110' : 'text-[#7764B8]'}`} />
                <div className="text-xs text-[#171717] font-medium">
                  <label className="cursor-pointer text-[#7764B8] hover:text-[#6653A5] font-semibold underline">
                    Click to browse
                    <input
                      type="file"
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      onChange={handleFileChange}
                    />
                  </label>{' '}
                  or drag and drop your poster file
                </div>
                <p className="text-[11px] text-[#666666]">
                  Supports PNG, JPG, JPEG, WEBP, and PDF up to 25MB
                </p>
                {posterFile && (
                  <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#378748] bg-[#E1F0E2] px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Selected: {posterFile.name}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Presets for Demo Testing */}
            <div className="pt-2 border-t border-[#E3E3E7]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#666666]">
                  Optional evaluation presets:
                </span>
                {samplePresetKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setSamplePresetKey('');
                      setPosterPreview('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800');
                    }}
                    className="text-[10px] text-[#7764B8] hover:underline font-semibold"
                  >
                    Clear Preset
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectPreset('violations')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    samplePresetKey === 'violations'
                      ? 'border-[#7764B8] bg-[#F0ECF8] text-[#171717]'
                      : 'border-[#E3E3E7] bg-white text-[#666666] hover:bg-[#F8F8FA]'
                  }`}
                >
                  <div className="font-bold text-[11px] text-[#7764B8] flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Poster with Deliberate Mismatches</span>
                  </div>
                  <p className="text-[10px] text-[#666666] mt-0.5">
                    Contains 50% discount, wrong logo, unapproved claims, and fake contact.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectPreset('clean')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    samplePresetKey === 'clean'
                      ? 'border-[#378748] bg-[#E1F0E2] text-[#171717]'
                      : 'border-[#E3E3E7] bg-white text-[#666666] hover:bg-[#F8F8FA]'
                  }`}
                >
                  <div className="font-bold text-[11px] text-[#378748] flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>100% Compliant Poster</span>
                  </div>
                  <p className="text-[10px] text-[#666666] mt-0.5">
                    Aligns perfectly with official website specs and 20% authorized cap.
                  </p>
                </button>
              </div>
            </div>

          </div>

          {/* Submit Action */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-sm shadow-subtle flex items-center justify-center space-x-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing... Please wait</span>
                </>
              ) : (
                <>
                  <span>Scan Now — Compare Website vs Poster</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

        {/* Right Col: Poster Visual Preview & Scan Progress */}
        <div className="space-y-5">
          
          <div className="trustora-card p-5 space-y-3">
            <h3 className="text-xs font-bold text-[#171717] flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <Eye className="w-3.5 h-3.5 text-[#7764B8]" />
                <span>Advertising Poster Preview</span>
              </span>
              <span className="trustora-badge-gray text-[10px]">
                {samplePresetKey ? 'SAMPLE PRESET' : (posterFile ? 'UPLOADED FILE' : 'IMAGE PREVIEW')}
              </span>
            </h3>

            <div className="rounded-xl overflow-hidden border border-[#E3E3E7] bg-[#F8F8FA] aspect-[4/5] relative flex items-center justify-center group shadow-sm">
              {posterPreview ? (
                <>
                  <img
                    src={posterPreview}
                    alt="Poster preview"
                    className="w-full h-full object-contain bg-[#171717]/5 group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white">
                    <p className="text-[11px] font-bold truncate">{campaignName}</p>
                    <p className="text-[9px] text-white/80">
                      {companyName} • {websiteUrl.replace(/^https?:\/\//, '')}
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-6 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#F0ECF8] text-[#7764B8] border border-[#B8AED4] flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-[#171717]">No Poster Uploaded Yet</div>
                  <p className="text-[11px] text-[#666666] leading-relaxed max-w-[200px] mx-auto">
                    Upload your advertising creative above, or click a demo evaluation preset.
                  </p>
                </div>
              )}
            </div>

            <div className="text-[11px] text-[#666666] space-y-1">
              <div className="flex justify-between">
                <span>OCR Extracted Text:</span>
                <span className="font-semibold text-[#171717]">Ready</span>
              </div>
              <div className="flex justify-between">
                <span>Color Palette Extraction:</span>
                <span className="font-semibold text-[#171717]">Automatic</span>
              </div>
              <div className="flex justify-between">
                <span>Computer Vision Analysis:</span>
                <span className="font-semibold text-[#171717]">Active</span>
              </div>
            </div>
          </div>

          {/* Animated Progress Modal / Card */}
          {loading && (
            <div className="trustora-card p-5 border border-[#7764B8] bg-[#F0ECF8]/60 space-y-3">
              <div className="flex items-center space-x-2 text-[#7764B8] font-bold text-xs">
                <div className="w-4 h-4 border-2 border-[#7764B8] border-t-transparent rounded-full animate-spin"></div>
                <span>Analysis in Progress ({Math.min(scanStep + 1, 5)}/5)</span>
              </div>
              <p className="text-xs font-semibold text-[#171717] min-h-[32px]">
                {processingStep || steps[scanStep]}
              </p>
              <div className="w-full bg-[#E3E3E7] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#7764B8] h-full transition-all duration-700 rounded-full"
                  style={{ width: `${((scanStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-[#666666]">
                Processing runs in background. You will be redirected when complete.
              </p>
            </div>
          )}

        </div>

      </form>

    </div>
  );
}

