import React from 'react';
import {
  X,
  Crown,
  UserCheck,
  Store,
  ShieldCheck,
  QrCode,
  Search,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Lock,
  Layers,
  CheckCircle2,
  KeyRound,
  LogOut,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentRole,
    setCurrentRole,
    currentUser,
    salonTheme,
    setSalonTheme,
    setSearchModalOpen,
    setPublicVerifyWatchId,
    resetToDemoData,
    setMobileCameraOpen,
    watches,
    isAuthenticated,
    openAuthPage,
    logout,
    openGoogleDriveVault,
  } = useApp();

  if (!isOpen) return null;

  const isHeritage = salonTheme === 'heritage-green';

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    onClose();
  };

  const handleOpenAuth = (
    portal?: 'customer' | 'seller' | 'admin' | 'buyer' | 'merchant' | 'authority'
  ) => {
    onClose();
    openAuthPage(portal);
  };

  const sampleWatchId = watches[0]?.tmqcWatchId || 'TMQC-W-2026-00184';

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className={`relative w-[310px] max-w-[85vw] h-full flex flex-col z-10 p-5 shadow-2xl transition-all duration-300 ${
          isHeritage
            ? 'bg-[#061811] text-[#FAF7EE] border-r border-[#C9A050]/30'
            : 'bg-[#08090E] text-[#E5E5E7] border-r border-[#D4AF37]/25'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#C9A050]/20">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg border flex items-center justify-center shadow-md ${
                isHeritage
                  ? 'bg-gradient-to-br from-[#133A29] to-[#071912] border-[#C9A050]/60 text-[#E2C479]'
                  : 'bg-gradient-to-br from-[#1C170E] to-[#0E0F14] border-[#D4AF37]/50 text-[#D4AF37]'
              }`}
            >
              <Crown className="w-5 h-5 text-[#E2C479]" />
            </div>
            <div>
              <div className="font-luxury font-bold tracking-wider text-sm">
                TRUEMOTION <span className="text-gold-gradient">QC</span>
              </div>
              <p className="text-[10px] tracking-widest uppercase text-[#9E9580]">
                Haute Horlogerie Console
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#9E9580] hover:text-white hover:bg-white/5 active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 overflow-y-auto py-5 space-y-6">
          {/* User Session & Separate Login Pages Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#17140B] via-[#0E1017] to-[#17140B] border border-[#D4AF37]/30 shadow-md">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#D4AF37]/20">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-xs font-bold text-[#E6CA65]">
                  {currentUser.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-semibold text-white tracking-wide">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-[#A69B82] font-mono-code uppercase">
                    {currentRole} Session Active
                  </div>
                </div>
              </div>

              {isAuthenticated && (
                <button
                  onClick={() => {
                    onClose();
                    logout();
                  }}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition cursor-pointer"
                  title="Sign out to Login Page"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Separate Login Portals Access */}
            <div className="pt-2.5">
              <div className="text-[9px] uppercase tracking-[0.18em] font-mono-code text-[#C5A059] mb-1.5 font-semibold flex items-center justify-between">
                <span>Separate Login Pages</span>
                <KeyRound className="w-3 h-3 text-[#D4AF37]" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => handleOpenAuth('customer')}
                  className="py-1.5 px-1 rounded-lg bg-blue-950/20 hover:bg-blue-900/30 border border-blue-500/30 text-[10px] text-white text-center font-medium transition cursor-pointer"
                >
                  Customer Login
                </button>
                <button
                  onClick={() => handleOpenAuth('seller')}
                  className="py-1.5 px-1 rounded-lg bg-amber-950/20 hover:bg-amber-900/30 border border-[#D4AF37]/30 text-[10px] text-white text-center font-medium transition cursor-pointer"
                >
                  Seller Login
                </button>
                <button
                  onClick={() => handleOpenAuth('admin')}
                  className="py-1.5 px-1 rounded-lg bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/30 text-[10px] text-white text-center font-medium transition cursor-pointer"
                >
                  Admin Login
                </button>
              </div>
            </div>
          </div>

          {/* Active Persona / Role Security Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0C120E] to-[#080E14] border border-[#D4AF37]/30 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#C9A050] font-semibold">
                Active Clearance Session
              </span>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#E6CA65] font-mono-code font-bold uppercase">
                {currentRole}
              </span>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-black/40 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C170E] to-[#0A0C0E] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shrink-0">
                {currentRole === 'admin' ? (
                  <ShieldCheck className="w-5 h-5 text-[#34D399]" />
                ) : currentRole === 'seller' ? (
                  <Store className="w-5 h-5 text-[#E6CA65]" />
                ) : (
                  <UserCheck className="w-5 h-5 text-[#93C5FD]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-luxury font-bold text-white truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#A69B82] truncate">
                  {currentRole === 'admin'
                    ? 'Lead Horologist & QC Master'
                    : currentRole === 'seller'
                    ? 'Verified Watch Merchant Atelier'
                    : 'VIP Private Salon Collector'}
                </div>
              </div>
            </div>

            {/* Switch Account Button */}
            <button
              onClick={() => {
                onClose();
                logout();
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37]/20 via-[#D4AF37]/30 to-[#D4AF37]/20 hover:from-[#D4AF37]/30 hover:to-[#D4AF37]/40 border border-[#D4AF37]/50 text-[#E6CA65] text-xs font-luxury font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 min-h-[46px]"
            >
              <KeyRound className="w-4 h-4 text-[#D4AF37]" />
              <span>SWITCH ACCOUNT / LOGOUT</span>
              <LogOut className="w-3.5 h-3.5 text-[#A69B82]" />
            </button>
          </div>

          {/* Salon Visual Aesthetic Toggle */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#C9A050] mb-2.5 font-semibold">
              Atelier Theme Atmosphere
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSalonTheme('heritage-green')}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition min-h-[56px] ${
                  salonTheme === 'heritage-green'
                    ? 'bg-[#0E2D20] border-[#C9A050] text-[#FAF7EE] shadow-md'
                    : 'bg-white/[0.02] border-white/10 text-[#9E9580]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#123E2A] border border-[#C9A050]" />
                <span className="text-[11px] font-bold">British Green</span>
              </button>

              <button
                onClick={() => setSalonTheme('geneva-obsidian')}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition min-h-[56px] ${
                  salonTheme === 'geneva-obsidian'
                    ? 'bg-[#171610] border-[#D4AF37] text-[#FAF7EE] shadow-md'
                    : 'bg-white/[0.02] border-white/10 text-[#9E9580]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#07080B] border border-[#D4AF37]" />
                <span className="text-[11px] font-bold">Obsidian Noir</span>
              </button>
            </div>
          </div>

          {/* Quick Tools */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#C9A050] mb-2.5 font-semibold">
              Horological Quick Tools
            </div>
            <div className="space-y-2">
              <button
                onClick={() => {
                  onClose();
                  openGoogleDriveVault();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-[#D4AF37]/30 hover:border-[#D4AF37] text-left transition min-h-[44px]"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#FAF7EE]">
                  <Cloud className="w-4 h-4 text-[#D4AF37]" />
                  <span>Google Drive Horological Vault</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C887B]" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  setMobileCameraOpen(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#C9A050]/40 text-left transition min-h-[44px]"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#FAF7EE]">
                  <Sparkles className="w-4 h-4 text-[#E2C479]" />
                  <span>Launch AI Camera Scanner</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C887B]" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  setPublicVerifyWatchId(sampleWatchId);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#C9A050]/40 text-left transition min-h-[44px]"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#FAF7EE]">
                  <QrCode className="w-4 h-4 text-[#E2C479]" />
                  <span>Public QR Verification Portal</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C887B]" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  setSearchModalOpen(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#C9A050]/40 text-left transition min-h-[44px]"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#FAF7EE]">
                  <Search className="w-4 h-4 text-[#E2C479]" />
                  <span>Search Registry (⌘K)</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C887B]" />
              </button>

              <button
                onClick={() => {
                  resetToDemoData();
                  onClose();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-red-500/40 text-left transition min-h-[44px]"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#E5A3A3]">
                  <RotateCcw className="w-4 h-4 text-red-400" />
                  <span>Reset Synthetic Demo Data</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C887B]" />
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="pt-4 border-t border-[#C9A050]/20 text-[10px] text-[#7A7463] text-center space-y-1">
          <div className="uppercase tracking-[0.16em] font-mono-code text-[#C9A050]/80">
            TrueMotion QC Mobile v3.0
          </div>
          <div className="italic font-serif">Dual-Vault Custody & Optical Inspection</div>
        </div>
      </div>
    </div>
  );
};
