import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, CheckCircle2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#E3E3E7] text-[#666666] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3.5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#F0ECF8] border border-[#B8AED4] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#7764B8]" />
              </div>
              <span className="text-base font-bold text-[#171717] font-mono">
                TRUSTORA<span className="text-[#7764B8]">.AI</span>
              </span>
            </div>
            <p className="text-[#666666] text-xs max-w-sm leading-relaxed">
              Protecting Brand Identity. Ensuring Digital Trust. Analyze your advertising posters against official website knowledge to detect inconsistencies before publication.
            </p>
            <div className="pt-1 text-[11px] text-[#666666]">
              <p className="font-semibold text-[#171717]">Problem Statement by Inkloom AI | We Code Coders</p>
              <p>Team TRUSTORA: Shreya Kotalwar | Dhanashri Dilip Bhakare | Pooja Kankhar</p>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-[#171717] text-xs font-bold uppercase tracking-wider mb-3">Product</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/dashboard/scan/new" className="hover:text-[#7764B8] transition-colors font-medium">Website vs Poster Scan</Link></li>
              <li><Link to="/features" className="hover:text-[#7764B8] transition-colors">AI Brand Verifier</Link></li>
              <li><Link to="/features" className="hover:text-[#7764B8] transition-colors">Claim Passport System</Link></li>
              <li><Link to="/features" className="hover:text-[#7764B8] transition-colors">Intent-Lock Rewriting</Link></li>
              <li><Link to="/verify-receipt" className="text-[#378748] font-semibold hover:underline flex items-center space-x-1">
                <span>Public Verification Ledger</span>
              </Link></li>
            </ul>
          </div>

          {/* Solutions Links */}
          <div>
            <h4 className="text-[#171717] text-xs font-bold uppercase tracking-wider mb-3">Solutions</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/solutions" className="hover:text-[#7764B8] transition-colors">Enterprise Brands</Link></li>
              <li><Link to="/solutions" className="hover:text-[#7764B8] transition-colors">Creative Agencies</Link></li>
              <li><Link to="/solutions" className="hover:text-[#7764B8] transition-colors">Legal & Compliance</Link></li>
              <li><Link to="/solutions" className="hover:text-[#7764B8] transition-colors">Regional Localization</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-[#171717] text-xs font-bold uppercase tracking-wider mb-3">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-[#7764B8] transition-colors">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#7764B8] transition-colors">How It Works</Link></li>
              <li><Link to="/pricing" className="hover:text-[#7764B8] transition-colors">Pricing Plans</Link></li>
              <li><Link to="/contact" className="hover:text-[#7764B8] transition-colors">Contact Support</Link></li>
              <li><Link to="/login" className="hover:text-[#7764B8] transition-colors font-semibold">Enterprise Sign In</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-[#E3E3E7] flex flex-col sm:flex-row items-center justify-between text-xs text-[#666666]">
          <p>© {new Date().getFullYear()} TRUSTORA AI. All rights reserved. Brand content you can prove before you publish.</p>
          <div className="flex items-center space-x-4 mt-3 sm:mt-0">
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#E1F0E2] text-[#378748] border border-[#C5E4C7] font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#378748]"></span>
              <span>TruthDNA Hash Chaining Active</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
