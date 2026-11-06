import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public Pages
import LandingPage from './pages/LandingPage';
import FeaturesPage from './pages/FeaturesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import SolutionsPage from './pages/SolutionsPage';
import PricingPage from './pages/PricingPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import VerifyReceiptPage from './pages/VerifyReceiptPage';

// Compliance & Dashboard Pages
import OverviewPage from './pages/OverviewPage';
import NewComplianceScanPage from './pages/NewComplianceScanPage';
import ScansListPage from './pages/ScansListPage';
import ScanDetailPage from './pages/ScanDetailPage';
import AnalysisResultsPage from './pages/AnalysisResultsPage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import ProofCardsPage from './pages/ProofCardsPage';
import IntentLockPage from './pages/IntentLockPage';
import ApprovalsPage from './pages/ApprovalsPage';
import InsightsPage from './pages/InsightsPage';
import TrustReceiptsPage from './pages/TrustReceiptsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import TeamPage from './pages/TeamPage';
import SettingsPage from './pages/SettingsPage';

// Public Layout (Light Enterprise Theme)
const PublicLayout = () => (
  <div className="min-h-screen flex flex-col bg-[#F8F8FA] text-[#171717]">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// Protected Dashboard Layout
const DashboardLayout = () => {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F8FA] flex text-[#171717]">
        <Sidebar />
        <div className="flex-1 ml-64 min-w-0 bg-[#F8F8FA]">
          <Outlet />
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-receipt" element={<VerifyReceiptPage />} />
          <Route path="/verify-receipt/:receiptId" element={<VerifyReceiptPage />} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          
          {/* Core Feature: Website & Poster Compliance Analysis */}
          <Route path="scan/new" element={<NewComplianceScanPage />} />
          <Route path="scans" element={<ScansListPage />} />
          <Route path="scans/:scanId" element={<AnalysisResultsPage />} />
          <Route path="scan/:scanId/results" element={<AnalysisResultsPage />} />
          <Route path="scans/:scanId/results" element={<AnalysisResultsPage />} />

          {/* Campaign & Knowledge Governance Modules */}
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="campaigns/new" element={<NewComplianceScanPage />} />
          <Route path="campaigns/:id" element={<CampaignDetailPage />} />
          <Route path="knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="proof-cards" element={<ProofCardsPage />} />
          <Route path="intent-lock" element={<IntentLockPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="trust-receipts" element={<TrustReceiptsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </ErrorBoundary>
  );
}
