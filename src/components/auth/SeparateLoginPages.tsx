import React, { useEffect } from 'react';
import {
  Crown,
  Store,
  ShieldCheck,
  X,
  ArrowLeft,
  KeyRound,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LoginSelectionScreen } from './LoginSelectionScreen';
import { AdminLoginPage } from './AdminLoginPage';
import { SellerLoginPage } from './SellerLoginPage';
import { CustomerLoginPage } from './CustomerLoginPage';

export const SeparateLoginPages: React.FC = () => {
  const {
    activeAuthPortal,
    setActiveAuthPortal,
    closeAuthPage,
    isAuthenticated,
    salonTheme,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // Normalize active portal
  const normalizedPortal =
    activeAuthPortal === 'merchant' || activeAuthPortal === 'seller'
      ? 'seller'
      : activeAuthPortal === 'authority' || activeAuthPortal === 'admin'
      ? 'admin'
      : activeAuthPortal === 'buyer' || activeAuthPortal === 'customer'
      ? 'customer'
      : activeAuthPortal === 'selection'
      ? 'selection'
      : 'customer';

  const isSelection = normalizedPortal === 'selection';
  const isAdmin = normalizedPortal === 'admin';
  const isSeller = normalizedPortal === 'seller';
  const isCustomer = normalizedPortal === 'customer';

  // Handle switching between separate login pages
  const handleSelectPortal = (portal: 'customer' | 'seller' | 'admin' | 'selection') => {
    setActiveAuthPortal(portal);
    if (typeof window !== 'undefined') {
      if (portal === 'selection') {
        window.location.hash = '#auth-selection';
      } else {
        window.location.hash = `#${portal}-login`;
      }
    }
  };

  // Sync with window.location.hash
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.toLowerCase();
    if (hash.includes('customer') || hash.includes('buyer')) {
      setActiveAuthPortal('customer');
    } else if (hash.includes('seller') || hash.includes('merchant')) {
      setActiveAuthPortal('seller');
    } else if (hash.includes('admin') || hash.includes('authority')) {
      setActiveAuthPortal('admin');
    } else if (hash.includes('selection')) {
      setActiveAuthPortal('selection');
    }
  }, [setActiveAuthPortal]);

  return (
    <div
      className={`min-h-screen w-full flex flex-col justify-between relative py-6 px-3 sm:px-6 lg:px-8 transition-colors duration-700 ${
        isHeritage
          ? 'bg-[#061811] text-[#FAF7EE]'
          : 'bg-[#07080B] text-[#E5E5E7]'
      }`}
    >
      {/* Ambient Lighting Gradient */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div
          className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] blur-[150px] transition-all duration-700 ${
            isAdmin
              ? 'bg-gradient-to-b from-[#10B981]/15 via-[#064E3B]/10 to-transparent'
              : isSeller
              ? 'bg-gradient-to-b from-[#C5A059]/15 via-[#855B14]/10 to-transparent'
              : isCustomer
              ? 'bg-gradient-to-b from-[#3B82F6]/15 via-[#1E293B]/20 to-transparent'
              : 'bg-gradient-to-b from-[#10B981]/10 via-[#D4AF37]/10 to-transparent'
          }`}
        />
      </div>

      {/* Top Header Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between pb-4 sm:pb-5 border-b border-[#D4AF37]/20">
        <div
          onClick={() => handleSelectPortal('selection')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-md transition-all ${
              isHeritage
                ? 'bg-gradient-to-br from-[#123826] to-[#071912] border-[#C9A050]/70 text-[#E2C479]'
                : 'bg-gradient-to-br from-[#1C170E] to-[#0E0F14] border-[#D4AF37]/50 text-[#D4AF37]'
            }`}
          >
            <Crown className="w-5 h-5 text-[#E2C479]" />
          </div>
          <div>
            <div className="font-luxury text-sm font-bold tracking-[0.16em] uppercase text-white flex items-center gap-2">
              <span>TRUEMOTION</span>
              <span className="text-gold-gradient font-black">QC</span>
            </div>
            <p className="text-[10px] tracking-[0.2em] uppercase font-light text-[#A69B82]">
              {isAdmin
                ? 'Admin Clearance Vault (Internal Only)'
                : isSeller
                ? 'Seller Atelier Terminal (Merchant KYC)'
                : isCustomer
                ? 'Customer Salon Portal (VIP Collector)'
                : 'Separate Login Portals'}
            </p>
          </div>
        </div>

        {/* Action Buttons: Portals Overview & Return to App */}
        <div className="flex items-center gap-2">
          {!isSelection ? (
            <button
              onClick={() => handleSelectPortal('selection')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[#C5BBA4] hover:text-white border border-[#D4AF37]/20 text-xs font-mono-code transition cursor-pointer min-h-[44px]"
              title="View all 3 login portal cards together"
            >
              <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>All Portals Overview</span>
            </button>
          ) : (
            <button
              onClick={() => handleSelectPortal('customer')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[#93C5FD] hover:text-white border border-[#3B82F6]/30 text-xs font-mono-code transition cursor-pointer min-h-[44px]"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Go to Customer Login</span>
            </button>
          )}

          <button
            onClick={closeAuthPage}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#C5BBA4] hover:text-white border border-[#D4AF37]/25 text-xs font-medium tracking-wide transition cursor-pointer min-h-[44px]"
          >
            {isAuthenticated ? (
              <>
                <span>Return to App</span>
                <X className="w-4 h-4 text-[#D4AF37]" />
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
                <span>Browse as Guest</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Prominent Separate Portals Switcher Navigation */}
      <div className="w-full max-w-2xl mx-auto my-3 sm:my-4 flex items-center justify-center">
        <div className="flex items-center p-1 rounded-2xl bg-black/80 border border-[#D4AF37]/35 shadow-2xl backdrop-blur-xl w-full gap-1">
          {/* 1. Customer Login Tab */}
          <button
            type="button"
            onClick={() => handleSelectPortal('customer')}
            className={`flex-1 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl text-xs font-mono-code transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
              isCustomer
                ? 'bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] text-white font-bold shadow-lg shadow-blue-500/25 border border-blue-400/50'
                : 'text-[#9A9BA8] hover:text-white hover:bg-white/5'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span className="truncate">Customer Login</span>
          </button>

          {/* 2. Seller Login Tab */}
          <button
            type="button"
            onClick={() => handleSelectPortal('seller')}
            className={`flex-1 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl text-xs font-mono-code transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
              isSeller
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-black font-bold shadow-lg shadow-amber-500/25 border border-amber-300/50'
                : 'text-[#9A9BA8] hover:text-white hover:bg-white/5'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-[#E6CA65]" />
            <span className="truncate">Seller Login</span>
          </button>

          {/* 3. Admin Login Tab (Restricted) */}
          <button
            type="button"
            onClick={() => handleSelectPortal('admin')}
            className={`flex-1 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl text-xs font-mono-code transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
              isAdmin
                ? 'bg-gradient-to-r from-[#059669] to-[#10B981] text-black font-bold shadow-lg shadow-emerald-500/25 border border-emerald-400/50'
                : 'text-[#9A9BA8] hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
            <span className="truncate">Admin Login</span>
          </button>
        </div>
      </div>

      {/* Main Container rendering the dedicated separate login page */}
      <main className="max-w-5xl w-full mx-auto flex-1 flex flex-col items-center justify-center my-2">
        {isCustomer && (
          <CustomerLoginPage
            onBack={() => handleSelectPortal('selection')}
            onSwitchPortal={(portal) => handleSelectPortal(portal as any)}
          />
        )}

        {isSeller && (
          <SellerLoginPage
            onBack={() => handleSelectPortal('selection')}
            onSwitchPortal={(portal) => handleSelectPortal(portal as any)}
          />
        )}

        {isAdmin && (
          <AdminLoginPage
            onBack={() => handleSelectPortal('selection')}
            onSwitchPortal={(portal) => handleSelectPortal(portal as any)}
          />
        )}

        {isSelection && (
          <LoginSelectionScreen
            onSelectRole={(role) => handleSelectPortal(role)}
          />
        )}
      </main>

      {/* Subtle Horological Bottom Note */}
      <footer className="max-w-5xl w-full mx-auto pt-5 text-center text-[10px] text-[#7E796E] font-mono-code uppercase tracking-[0.16em] border-t border-white/[0.05]">
        <span>TRUE MOTION QC • Haute Horlogerie Cryptographic Trust Platform • Synthetic Demo Prototype</span>
      </footer>
    </div>
  );
};
