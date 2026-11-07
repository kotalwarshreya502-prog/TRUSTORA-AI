import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Layers,
  FileCheck2,
  RefreshCw,
  Eye,
  Check,
  ChevronRight,
  Fingerprint,
  Zap,
  Globe,
  ScanLine,
  Building,
  FileImage,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth, getRoleRedirectPath } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, user, loadDemoRole } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  const [loadingRole, setLoadingRole] = useState('');

  const handleLaunchDemo = async (role = 'Admin') => {
    try {
      setDemoLoading(true);
      setLoadingRole(role);
      const authenticatedUser = await loadDemoRole(role);
      navigate(getRoleRedirectPath(authenticatedUser?.role || role));
    } catch (err) {
      console.error(err);
    } finally {
      setDemoLoading(false);
      setLoadingRole('');
    }
  };

  return (
    <div className="space-y-24 pb-20 overflow-hidden bg-[#F8F8FA] text-[#171717]">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        
        {/* Tagline Announcement Pill */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white border border-[#E3E3E7] text-xs text-[#666666] mb-8 shadow-subtle"
        >
          <span className="w-2 h-2 rounded-full bg-[#378748] animate-pulse"></span>
          <span className="font-bold text-[#171717]">TRUSTORA AI</span>
          <span className="text-[#E3E3E7]">|</span>
          <span className="text-[#7764B8] font-semibold">Protecting Brand Identity. Ensuring Digital Trust.</span>
        </motion.div>

        {/* Master Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#171717] tracking-tight leading-[1.15] max-w-5xl mx-auto"
        >
          Protect Your Brand.{' '}
          <span className="text-[#7764B8]">Verify Every Message.</span>
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 text-base sm:text-lg text-[#666666] max-w-3xl mx-auto font-normal leading-relaxed"
        >
          AI-powered brand compliance and content verification that keeps every campaign aligned with your approved brand identity. Automatically analyze company websites against advertising posters to eliminate mismatches before publication.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center space-y-6 w-full max-w-2xl mx-auto px-4"
        >
          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full">
            <Link
              to={isAuthenticated ? getRoleRedirectPath(user?.role) : "/register"}
              className="w-full sm:w-auto min-w-[210px] min-h-[48px] px-7 py-3.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] active:scale-[0.99] text-white font-semibold text-sm shadow-subtle flex items-center justify-center space-x-2 transition-all"
            >
              <span className="truncate">{isAuthenticated ? `Enter ${user?.role || ''} Dashboard` : "Get Started Free"}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => handleLaunchDemo('Admin')}
              disabled={demoLoading}
              className="w-full sm:w-auto min-w-[210px] min-h-[48px] px-7 py-3.5 rounded-xl bg-white hover:bg-[#F0ECF8] active:scale-[0.99] border border-[#E3E3E7] hover:border-[#B8AED4] text-[#171717] font-semibold text-sm shadow-subtle flex items-center justify-center space-x-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#7764B8] shrink-0" />
              <span className="truncate">{demoLoading && loadingRole === 'Admin' ? 'Launching Admin Demo...' : 'Instant Admin Demo'}</span>
            </button>
          </div>

          {/* Quick Evaluator Role Portals Card */}
          <div className="w-full pt-4 border-t border-[#E3E3E7]/80 flex flex-col items-center space-y-3">
            <div className="flex items-center space-x-2 text-center">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#666666]">
                Evaluator 1-Click Role Portals
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7]">
                Live Instant Demo
              </span>
            </div>

            {/* Responsive Grid: 1 col on mobile, 2 cols on tablet, 4 cols on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
              {[
                { role: 'Admin', color: 'text-[#7764B8] border-[#B8AED4] hover:bg-[#F0ECF8] hover:border-[#7764B8]', desc: 'Executive' },
                { role: 'Manager', color: 'text-[#7764B8] border-[#B8AED4] hover:bg-[#F0ECF8] hover:border-[#7764B8]', desc: 'Signatory' },
                { role: 'Reviewer', color: 'text-[#E6A23C] border-[#FDE1B3] hover:bg-[#FFF7E8] hover:border-[#E6A23C]', desc: 'Inspector' },
                { role: 'Creator', color: 'text-[#378748] border-[#C5E4C7] hover:bg-[#E1F0E2] hover:border-[#378748]', desc: 'Campaign' },
              ].map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleLaunchDemo(r.role)}
                  disabled={demoLoading}
                  className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white border text-xs font-semibold shadow-xs transition-all flex items-center justify-between sm:justify-center space-x-2 disabled:opacity-60 cursor-pointer active:scale-[0.98] ${r.color}`}
                >
                  <span className="flex items-center space-x-1.5 truncate">
                    <span className="font-bold">{r.role}</span>
                    <span className="font-medium text-[#666666] hidden sm:inline">•</span>
                    <span>Dashboard</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 opacity-80" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Live Product Dashboard Preview (Interactive Graphic) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-14 max-w-5xl mx-auto rounded-2xl bg-white border border-[#E3E3E7] shadow-card overflow-hidden text-left"
        >
          {/* Mock Browser Header */}
          <div className="bg-[#F8F8FA] px-4 py-3 border-b border-[#E3E3E7] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-[#D9534F]/80"></span>
              <span className="w-3 h-3 rounded-full bg-[#E6A23C]/80"></span>
              <span className="w-3 h-3 rounded-full bg-[#378748]/80"></span>
              <span className="text-xs font-mono text-[#666666] ml-2">trustora.ai/dashboard/scans/SCN-2026-8841</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="trustora-badge-green text-[10px]">AI OCR + DOM Active</span>
              <span className="trustora-badge-purple text-[10px]">Pre-Publish Gate</span>
            </div>
          </div>

          {/* Side-by-Side Proof Card Demo Box */}
          <div className="p-6 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-[#7764B8]">SCN-2026-8841</span>
                <h3 className="text-sm font-bold text-[#171717] mt-0.5">TechNova Q4 Promotional Poster Analysis</h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="trustora-badge-error text-xs font-bold">5 Mismatches Detected</span>
                <span className="trustora-badge-purple text-xs font-bold">Pending Admin Review</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Left: Poster Side */}
              <div className="p-4 rounded-xl bg-[#FDF0EE]/60 border border-[#F8CBC8] space-y-2">
                <div className="flex items-center justify-between text-[#D9534F] font-bold text-xs">
                  <span className="flex items-center space-x-1">
                    <FileImage className="w-4 h-4" />
                    <span>Uploaded Advertising Poster</span>
                  </span>
                  <span className="text-[10px] text-[#666666]">OCR Extracted</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#F8CBC8] font-mono text-[11px] text-[#171717]">
                  "MEGA HOLIDAY BLOWOUT SALE! Get 50% OFF Everything - Code: NOVA50! Now only $149!"
                </div>
                <p className="text-[11px] text-[#D9534F]">
                  ⚠️ Discrepancy: Advertised 50% discount exceeds authorized commercial ceiling.
                </p>
              </div>

              {/* Right: Website Side */}
              <div className="p-4 rounded-xl bg-[#E1F0E2]/60 border border-[#C5E4C7] space-y-2">
                <div className="flex items-center justify-between text-[#378748] font-bold text-xs">
                  <span className="flex items-center space-x-1">
                    <Globe className="w-4 h-4" />
                    <span>Official Website Verified Fact</span>
                  </span>
                  <span className="text-[10px] text-[#666666]">DOM Scraped</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#C5E4C7] font-mono text-[11px] text-[#171717]">
                  "Official Starting Price: $299. Maximum authorized promotional discount: 20% OFF (Code: NOVA20)."
                </div>
                <p className="text-[11px] text-[#378748]">
                  ✓ Verified Truth: Claim Passport CP-PRC-101 / Q4 Rate Card.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171717]">
                AI Suggested Correction: <span className="text-[#7764B8]">"20% OFF with code NOVA20 - Starting at $239"</span>
              </span>
              <Link
                to="/dashboard/scan/new"
                className="text-xs font-bold text-[#7764B8] hover:text-[#6653A5] underline flex items-center space-x-1"
              >
                <span>Try live scan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

      </section>

      {/* 2. DUAL MONITORING SYSTEM */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-3xl mx-auto">
          <span className="trustora-badge-purple">DUAL MONITORING SYSTEM</span>
          <h2 className="text-3xl font-extrabold text-[#171717] tracking-tight">
            Complete Verification: Before and After Publication
          </h2>
          <p className="text-xs text-[#666666]">
            Ensure total brand governance across both creators' pre-launch creatives and live connected public channels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Uploaded Content Monitoring */}
          <div className="trustora-card p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#F0ECF8] text-[#7764B8] flex items-center justify-center font-bold">
              <ScanLine className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">Workflow A: Uploaded Content Monitoring</h3>
            <p className="text-xs text-[#666666] leading-relaxed">
              Brand creators upload draft campaign assets in PNG, JPG, JPEG, WEBP, and PDF. The AI engine performs OCR, computer vision, and NLP extraction, cross-referencing every claim against official website URLs and the approved Knowledge Base.
            </p>
            <ul className="space-y-1.5 text-xs text-[#171717]">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Pre-publication poster and banner review</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Price, discount, and voucher validation</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Logo geometry and color swatch compliance</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Published Content Monitoring */}
          <div className="trustora-card p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#E1F0E2] text-[#378748] flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">Workflow B: Published Content Monitoring</h3>
            <p className="text-xs text-[#666666] leading-relaxed">
              Connect authorized social media platforms (Instagram, Facebook, LinkedIn) and corporate website portals. Manually trigger scans or schedule continuous monitoring to catch unauthorized drifts, expired discounts, or rogue claims immediately.
            </p>
            <ul className="space-y-1.5 text-xs text-[#171717]">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Multi-platform authorized API integration</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Real-time difference highlights & alerts</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#378748]" />
                <span>Automated Proof Card generation into review queue</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. AI VERIFICATION TECHNOLOGY (THE 12 AUDIT CHECKS) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-3xl mx-auto">
          <span className="trustora-badge-purple">INTELLIGENT AUDIT ENGINE</span>
          <h2 className="text-3xl font-extrabold text-[#171717] tracking-tight">
            12 Deterministic Compliance Checks
          </h2>
          <p className="text-xs text-[#666666]">
            Every campaign asset is evaluated across comprehensive visual, legal, and commercial dimensions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {[
            { title: 'Logo Mismatch & Geometry', desc: 'Detects outdated logos, distorted aspect ratios, unapproved vector geometries, and inverted marks.' },
            { title: 'Brand Name Spelling', desc: 'Flags misspelled corporate trademarks, unregistered aliases, and inconsistent company references.' },
            { title: 'Price & Discount Slippage', desc: 'Identifies unauthorized price drops, excessive promotional percentages, and margin-eroding promises.' },
            { title: 'Expired Voucher Codes', desc: 'Verifies promo codes against active e-commerce and checkout coupon databases.' },
            { title: 'Contact Information Audit', desc: 'Catches unmonitored external inboxes, spoofed numbers, and incorrect support links.' },
            { title: 'Destination URL Verification', desc: 'Validates official canonical domain extensions, preventing typos and security phishing warnings.' },
            { title: 'Unapproved Technical Claims', desc: 'Ensures hardware endurance, battery benchmarks, and speed metrics match certified spec sheets.' },
            { title: 'Brand Voice & Restricted Lexicon', desc: 'Eliminates prestige-eroding terms like "cheapest" in favor of authorized enterprise value terms.' },
            { title: 'Mandatory Legal Disclaimers', desc: 'Verifies qualifying asterisk footnotes, regulatory notices, and promotional expiration dates.' },
            { title: 'Visual Palette Consistency', desc: 'Checks primary purple (#7764B8), soft lavender, and background contrast against WCAG AA standards.' },
            { title: 'Spelling & Grammar Engine', desc: 'Eliminates embarrassing typographical slips and formatting inconsistencies in promotional headlines.' },
            { title: 'Regional Localization (Marathi/Hindi)', desc: 'Validates Indic language translations and regional discount figures against English counterparts.' },
          ].map((item, idx) => (
            <div key={idx} className="trustora-card p-4 space-y-2">
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#F0ECF8] text-[#7764B8] font-bold text-[10px] flex items-center justify-center">
                  {idx + 1}
                </span>
                <h4 className="font-bold text-[#171717] text-xs">{item.title}</h4>
              </div>
              <p className="text-[#666666] text-[11px] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PROOF CARDS & HUMAN APPROVAL WORKFLOW */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-3xl mx-auto">
          <span className="trustora-badge-green">CORE GOVERNANCE PHILOSOPHY</span>
          <h2 className="text-3xl font-extrabold text-[#171717] tracking-tight">
            AI Detects. AI Explains. Humans Decide. Managers Authorize.
          </h2>
          <p className="text-xs text-[#666666]">
            AI never independently approves or publishes content. Every recommendation is gated by authorized humans.
          </p>
        </div>

        {/* Workflow Diagram Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="trustora-card p-5 space-y-2 text-center">
            <div className="w-8 h-8 rounded-full bg-[#F0ECF8] text-[#7764B8] font-bold flex items-center justify-center mx-auto text-xs">1</div>
            <h4 className="font-bold text-[#171717]">Creator Submits</h4>
            <p className="text-[#666666] text-[11px]">User inputs company website and uploads advertising poster in seconds.</p>
          </div>

          <div className="trustora-card p-5 space-y-2 text-center">
            <div className="w-8 h-8 rounded-full bg-[#F0ECF8] text-[#7764B8] font-bold flex items-center justify-center mx-auto text-xs">2</div>
            <h4 className="font-bold text-[#171717]">AI Analysis</h4>
            <p className="text-[#666666] text-[11px]">OCR, DOM extraction, and Claim Passport verification create evidence-based Proof Cards.</p>
          </div>

          <div className="trustora-card p-5 space-y-2 text-center">
            <div className="w-8 h-8 rounded-full bg-[#FFF7E8] text-[#E6A23C] font-bold flex items-center justify-center mx-auto text-xs">3</div>
            <h4 className="font-bold text-[#171717]">Reviewer Checks</h4>
            <p className="text-[#666666] text-[11px]">Human reviewers examine side-by-side evidence, accept corrections, and attach guidance.</p>
          </div>

          <div className="trustora-card p-5 space-y-2 text-center border-[#7764B8]">
            <div className="w-8 h-8 rounded-full bg-[#E1F0E2] text-[#378748] font-bold flex items-center justify-center mx-auto text-xs">4</div>
            <h4 className="font-bold text-[#171717]">Manager Authorizes</h4>
            <p className="text-[#666666] text-[11px]">Final gatekeeper signs off. Pre-Publish Gate stamps a tamper-proof Trust Receipt.</p>
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="trustora-card p-10 sm:p-12 text-center space-y-6 bg-gradient-to-b from-white to-[#F0ECF8]/40 border-[#B8AED4]">
          <div className="w-12 h-12 rounded-2xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#7764B8]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              Ready to verify your advertising campaigns?
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] max-w-xl mx-auto">
              Start your free compliance audit today. Protect brand reputation, ensure legal truth, and publish with complete digital confidence.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full max-w-md mx-auto">
            <Link
              to="/register"
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white font-semibold text-xs shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>Create Creator Account</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <button
              type="button"
              onClick={() => handleLaunchDemo('Admin')}
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] hover:border-[#B8AED4] text-[#171717] font-semibold text-xs transition-all shadow-subtle flex items-center justify-center cursor-pointer"
            >
              <span>Instant Evaluator Demo</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
