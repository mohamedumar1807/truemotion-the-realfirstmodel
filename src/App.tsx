/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { MobileDrawer } from './components/common/MobileDrawer';
import { MobileAICameraScanner } from './components/common/MobileAICameraScanner';
import { MobileWatchDetailView } from './components/customer/MobileWatchDetailView';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { PublicWatchQRModal } from './components/common/PublicWatchQRModal';
import { DigitalPassportModal } from './components/passport/DigitalPassportModal';
import { ProofRecordModal } from './components/passport/ProofRecordModal';
import { AdminInspectionBayModal } from './components/admin/AdminInspectionBayModal';
import { CertificateModal } from './components/certificate/CertificateModal';
import { AdminWatchProfileModal } from './components/admin/AdminWatchProfileModal';
import { LiveOrderTrackerModal } from './components/common/LiveOrderTrackerModal';
import { PackingInspectionModal } from './components/common/PackingInspectionModal';
import { TransactionShieldModal } from './components/common/TransactionShieldModal';
import { SellerAICameraVerificationModal } from './components/seller/SellerAICameraVerificationModal';
import { WatchInsuranceQuoteModal } from './components/insurance/WatchInsuranceQuoteModal';
import { GoogleDriveVaultModal } from './components/drive/GoogleDriveVaultModal';
import { MarketplaceView } from './components/customer/MarketplaceView';
import { SellerDashboard } from './components/seller/SellerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AIIntelligencePortal } from './components/ai/AIIntelligencePortal';
import { InvestigationPortal } from './components/investigator/InvestigationPortal';
import { SeparateLoginPages } from './components/auth/SeparateLoginPages';
import { Lock, Sparkles, QrCode, ShoppingBag, RefreshCw, ShieldCheck } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, { hasError: boolean; error: Error | null }> {
  public state = { hasError: false, error: null as Error | null };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  public static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("TrueMotion QC Error Boundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07080B] text-[#E5E5E7] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-[#0E1017] border border-[#D4AF37]/40 rounded-3xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#162C22] border border-[#234234] flex items-center justify-center text-[#E88A56] mx-auto mb-4 shadow-lg">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-luxury font-bold text-white mb-2">TRUEMOTION QC RECOVERY</h2>
            <p className="text-xs text-[#A69B82] mb-6 font-light">
              An unexpected runtime state was encountered. Click below to reset local vault storage and restore pristine demo state.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  try {
                    localStorage.clear();
                  } catch (e) {
                    console.error(e);
                  }
                  window.location.reload();
                }}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] text-black font-bold text-xs uppercase tracking-[0.15em] font-luxury shadow-lg cursor-pointer hover:brightness-110 transition flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset & Reload Vault</span>
              </button>
            </div>
            {this.state.error && (
              <div className="mt-6 p-3 rounded-xl bg-black/60 border border-red-500/20 text-red-400 text-[10px] font-mono-code text-left overflow-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

const MainAppContent: React.FC = () => {
  const {
    currentRole,
    setPublicVerifyWatchId,
    setTransactionShieldOpen,
    salonTheme,
    mobileCameraOpen,
    setMobileCameraOpen,
    activeMobileWatchId,
    setActiveMobileWatchId,
    authPageActive,
    isAuthenticated,
    isAuthLoading,
    googleDriveModalOpen,
    setGoogleDriveModalOpen,
    googleDrivePreselectedWatchId,
    openGoogleDriveVault,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // Wait for Firebase Auth session restoration on refresh before showing login or portal
  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07080B] text-[#FAF7EE]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs tracking-[0.18em] uppercase text-[#A69B82]">
            Restoring TrueMotionQC Session…
          </p>
        </div>
      </div>
    );
  }

  // If separate login page view is requested or active, render the dedicated separate login portals
  if (authPageActive || !isAuthenticated) {
    return <SeparateLoginPages />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans relative overflow-x-hidden bg-[#F7F3EC] text-[#1A231E] selection:bg-[#C2561A]/20 selection:text-[#162C22]">
      {/* Sticky TrustMart Header */}
      <Header />

      {/* Main Role-Specific Viewport with safe padding for mobile bottom nav */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-28 lg:pb-12">
        {currentRole === 'customer' && <MarketplaceView />}
        {currentRole === 'seller' && <SellerDashboard />}
        {currentRole === 'admin' && <AdminDashboard />}
        {currentRole === 'ai_analyst' && <AIIntelligencePortal />}
        {currentRole === 'investigator' && <InvestigationPortal />}
      </main>

      {/* TrustMart Footer */}
      <footer className="hidden lg:block py-8 px-6 mt-12 text-xs bg-[#162C22] text-[#D7DFD9] border-t border-[#234234]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#C2561A] text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <div>
              <div className="font-display font-extrabold text-sm text-white">TrueMotionQC</div>
              <p className="text-[11px] text-[#B8C7BE]">
                Evidence-Based Marketplace · Verified Sellers · Human-Led Oversight
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
            <button
              onClick={() => setTransactionShieldOpen(true)}
              className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#E88A56]" />
              Escrow Protection
            </button>
            <span className="text-white/20">|</span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E88A56]" />
              AI Decision Support
            </span>
            <span className="text-white/20">|</span>
            <button
              onClick={() => setPublicVerifyWatchId('TMQC-W-2026-00184')}
              className="flex items-center gap-1.5 text-[#E88A56] hover:text-white transition underline underline-offset-4 font-semibold cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              Verify Product Evidence
            </button>
          </div>

          <div className="text-[11px] text-[#B8C7BE] text-right">
            © 2026 TrueMotionQC · Five Connected Portals, One Trusted Ecosystem
          </div>
        </div>
      </footer>

      {/* =======================================================================
          MOBILE-NATIVE BOTTOM NAVIGATION (Always docked at bottom of mobile viewports)
      ======================================================================== */}
      <MobileBottomNav />

      {/* Mobile-Native Drawer Navigation */}
      <MobileDrawer />

      {/* Native Mobile AI Camera Scanner Modal */}
      {mobileCameraOpen && (
        <MobileAICameraScanner onClose={() => setMobileCameraOpen(false)} />
      )}

      {/* Native Mobile Watch Detail View */}
      {activeMobileWatchId && (
        <MobileWatchDetailView
          watchId={activeMobileWatchId}
          onClose={() => setActiveMobileWatchId(null)}
        />
      )}

      {/* Global Modals */}
      <GlobalSearchModal />
      <PublicWatchQRModal />
      <DigitalPassportModal />
      <ProofRecordModal />
      <AdminInspectionBayModal />
      <CertificateModal />
      <AdminWatchProfileModal />
      <LiveOrderTrackerModal />
      <PackingInspectionModal />
      <TransactionShieldModal />
      <SellerAICameraVerificationModal />
      <WatchInsuranceQuoteModal />

      {/* Google Drive Horological Vault Modal */}
      <GoogleDriveVaultModal
        isOpen={googleDriveModalOpen}
        onClose={() => setGoogleDriveModalOpen(false)}
        preselectedWatchId={googleDrivePreselectedWatchId}
      />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
