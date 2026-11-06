import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleBasedRoute from './components/RoleBasedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth, getRoleRedirectPath } from './context/AuthContext';
import { SidebarProvider } from './context/SidebarContext';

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

// Four Distinct Role Dashboards
import AdminDashboard from './pages/AdminDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import CreatorDashboard from './pages/CreatorDashboard';
import ReviewerDashboard from './pages/ReviewerDashboard';

// Compliance & Governance Modules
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

// Protected Dashboard Layout with Role-Aware Sidebar
const DashboardLayout = ({ children }) => {
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#F8F8FA] flex text-[#171717]">
          <Sidebar />
          <div className="flex-1 ml-0 md:ml-64 min-w-0 bg-[#F8F8FA]">
            {children || <Outlet />}
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
};

// Automatic Dashboard Redirect Helper
const DashboardRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] flex items-center justify-center text-[#7764B8] text-sm font-medium">
        Loading designated role workspace...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getRoleRedirectPath(user?.role)} replace />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/solutions" element={<SolutionsPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            
            {/* General Login & 4 Dedicated Role Portals */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<LoginPage portalRole="Admin" />} />
            <Route path="/manager/login" element={<LoginPage portalRole="Manager" />} />
            <Route path="/creator/login" element={<LoginPage portalRole="Creator" />} />
            <Route path="/reviewer/login" element={<LoginPage portalRole="Reviewer" />} />
            
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-receipt" element={<VerifyReceiptPage />} />
            <Route path="/verify-receipt/:receiptId" element={<VerifyReceiptPage />} />
          </Route>

          {/* 1. ADMIN EXCLUSIVE DASHBOARD ROUTE */}
          <Route
            path="/admin/dashboard"
            element={
              <RoleBasedRoute allowedRoles={['Admin']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </RoleBasedRoute>
            }
          />

          {/* 2. MANAGER EXCLUSIVE DASHBOARD ROUTE */}
          <Route
            path="/manager/dashboard"
            element={
              <RoleBasedRoute allowedRoles={['Manager']}>
                <DashboardLayout>
                  <ManagerDashboard />
                </DashboardLayout>
              </RoleBasedRoute>
            }
          />

          {/* 3. CREATOR EXCLUSIVE DASHBOARD ROUTE */}
          <Route
            path="/creator/dashboard"
            element={
              <RoleBasedRoute allowedRoles={['Creator']}>
                <DashboardLayout>
                  <CreatorDashboard />
                </DashboardLayout>
              </RoleBasedRoute>
            }
          />

          {/* 4. REVIEWER EXCLUSIVE DASHBOARD ROUTE */}
          <Route
            path="/reviewer/dashboard"
            element={
              <RoleBasedRoute allowedRoles={['Reviewer']}>
                <DashboardLayout>
                  <ReviewerDashboard />
                </DashboardLayout>
              </RoleBasedRoute>
            }
          />

          {/* SMART REDIRECT FOR /dashboard -> Maps automatically to /<role>/dashboard */}
          <Route path="/dashboard" element={<DashboardRedirect />} />

          {/* Nested Governance Features Workspace (Accessible under Role-Guards) */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route path="scan/new" element={<NewComplianceScanPage />} />
            <Route path="scans" element={<ScansListPage />} />
            <Route path="scans/:scanId" element={<AnalysisResultsPage />} />
            <Route path="scan/:scanId/results" element={<AnalysisResultsPage />} />
            <Route path="campaigns" element={<CampaignsPage />} />
            <Route path="campaigns/new" element={<NewComplianceScanPage />} />
            <Route path="campaigns/:id" element={<CampaignDetailPage />} />
            
            {/* Knowledge Base (Manager & Admin Exclusive) */}
            <Route
              path="knowledge-base"
              element={
                <RoleBasedRoute allowedRoles={['Manager', 'Admin']}>
                  <KnowledgeBasePage />
                </RoleBasedRoute>
              }
            />

            <Route path="proof-cards" element={<ProofCardsPage />} />
            <Route path="intent-lock" element={<IntentLockPage />} />
            <Route path="approvals" element={<ApprovalsPage />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="trust-receipts" element={<TrustReceiptsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            
            {/* Team Management (Admin Exclusive) */}
            <Route
              path="team"
              element={
                <RoleBasedRoute allowedRoles={['Admin']}>
                  <TeamPage />
                </RoleBasedRoute>
              }
            />

            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all redirect to Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ErrorBoundary>
  );
}
