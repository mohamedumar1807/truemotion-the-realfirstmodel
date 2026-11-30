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
import { SeparateLoginPages } from './components/auth/SeparateLoginPages';
import { DemoJourneyController } from './components/common/DemoJourneyController';
import { ShieldCheck, Lock, Sparkles, QrCode, Crown, Cloud, AlertTriangle, RefreshCw } from 'lucide-react';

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
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1E190E] to-[#0D0E14] border border-[#D4AF37]/60 flex items-center justify-center text-[#D4AF37] mx-auto mb-4 shadow-lg">
              <Crown className="w-8 h-8" />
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
    googleDriveModalOpen,
    setGoogleDriveModalOpen,
    googleDrivePreselectedWatchId,
    openGoogleDriveVault,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // If separate login page view is requested or active, render the dedicated separate login portals
  if (authPageActive || !isAuthenticated) {
    return <SeparateLoginPages />;
  }

  return (
    <div
      className={`min-h-screen flex flex-col font-sans relative overflow-x-hidden transition-colors duration-700 ${
        isHeritage
          ? 'bg-[#071912] text-[#FAF7EE] selection:bg-[#C9A050] selection:text-[#071912]'
          : 'bg-[#07080B] text-[#E5E5E7] selection:bg-[#C5A059] selection:text-black'
      }`}
    >
      {/* Royal Ambient Glow Background Accents */}
      <div
        className={`fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[380px] blur-[150px] pointer-events-none -z-10 transition-all duration-1000 ${
          isHeritage
            ? 'bg-gradient-to-b from-[#C9A050]/15 via-[#133A2A]/20 to-transparent'
            : 'bg-gradient-to-b from-[#C5A059]/10 via-[#C5A059]/3 to-transparent'
        }`}
      />

      {/* Sticky Royal Header (Responsive: Compact Mobile vs Full Desktop) */}
      <Header />

      {/* Main Role-Specific Viewport with safe padding for bottom nav */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-28 md:pb-12">
        {currentRole === 'customer' && <MarketplaceView />}
        {currentRole === 'seller' && <SellerDashboard />}
        {currentRole === 'admin' && <AdminDashboard />}
      </main>

      {/* Royal Horological Footer (Hidden or compact on mobile, full on desktop) */}
      <footer
        className={`hidden md:block py-8 px-4 sm:px-6 lg:px-8 mt-16 text-xs transition-colors duration-700 shadow-[0_-10px_40px_rgba(0,0,0,0.85)] ${
          isHeritage
            ? 'bg-[#040E0A] border-t border-[#C9A050]/25 text-[#E8DFC8]'
            : 'bg-[#050609] border-t border-[#C5A059]/20 text-[#8A8D9A]'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-9 h-9 border rounded-lg flex items-center justify-center shadow-md ${
                isHeritage
                  ? 'bg-gradient-to-br from-[#123827] to-[#061912] border-[#C9A050]/60 text-[#E2C479]'
                  : 'bg-gradient-to-br from-[#1E190E] to-[#0D0E14] border-[#D4AF37]/50 text-[#E6CA65]'
              }`}
            >
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div
                className={`font-luxury tracking-[0.16em] uppercase text-xs font-semibold ${
                  isHeritage ? 'text-[#FAF7EE]' : 'text-white'
                }`}
              >
                TRUEMOTION <span className="text-gold-gradient font-bold">QC</span>
              </div>
              <p
                className={`text-[10px] tracking-[0.2em] uppercase font-light ${
                  isHeritage ? 'text-[#C9A050]' : 'text-[#A69B82]'
                }`}
              >
                Haute Horlogerie Trust, Forensic Verification & Custody
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[10px] uppercase tracking-[0.16em] text-[#8C887B]">
            <button
              onClick={() => setTransactionShieldOpen(true)}
              className="flex items-center gap-1.5 text-[#BDB59F] hover:text-[#E6CA65] transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
              Dual-Sided Escrow Vault
            </button>
            <span className="text-[#C5A059]/30">|</span>
            <span className="flex items-center gap-1.5 text-[#BDB59F]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              7-Stage AI Optical Scan
            </span>
            <span className="text-[#C5A059]/30">|</span>
            <button
              onClick={() => openGoogleDriveVault()}
              className="flex items-center gap-1.5 text-[#BDB59F] hover:text-[#E6CA65] transition cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5 text-[#D4AF37]" />
              Google Drive Horological Vault
            </button>
            <span className="text-[#C5A059]/30">|</span>
            <button
              onClick={() => setPublicVerifyWatchId('TMQC-W-2026-00184')}
              className="flex items-center gap-1.5 text-[#E6CA65] hover:text-[#FFF] transition underline underline-offset-4 decoration-[#C5A059]/60 font-medium cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              Public Verification Portal
            </button>
          </div>

          <div className="text-[10px] text-[#6E6B60] text-center md:text-right flex flex-col items-center md:items-end gap-1">
            <div className="flex items-center gap-2">
              <span className="uppercase tracking-[0.18em] font-mono-code text-[9px]">Custody Ledger v2.4.0-Geneva</span>
              <span className="h-2 w-[1px] bg-[#C5A059]/30"></span>
              <span className="text-[#D4AF37] uppercase tracking-wider font-mono-code text-[9px]">Cryptographically Sealed</span>
            </div>
            <span className="italic text-[#7A7463] font-serif">© 2026 TrueMotion QC • Synthetic Horological Demo Console</span>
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

      {/* Required Demo Journey (Section 26) Controller */}
      <DemoJourneyController />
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
