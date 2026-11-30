import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Bell,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  UserCheck,
  Store,
  Eye,
  SlidersHorizontal,
  ExternalLink,
  Crown,
  Menu,
  KeyRound,
  LogOut,
  ChevronDown,
  Lock,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { isGoogleDriveConnected, subscribeToGoogleAuth } from '../../services/googleAuthService';

export const Header: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    resetToDemoData,
    setSearchModalOpen,
    setPublicVerifyWatchId,
    setMobileMenuOpen,
    watches,
    salonTheme,
    setSalonTheme,
    isAuthenticated,
    openAuthPage,
    logout,
    openGoogleDriveVault,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [driveConnected, setDriveConnected] = useState<boolean>(isGoogleDriveConnected());

  useEffect(() => {
    return subscribeToGoogleAuth((_user, token) => {
      setDriveConnected(Boolean(token));
    });
  }, []);

  const roleFilteredNotifications = notifications.filter(
    (n) => n.targetRole === currentRole || n.targetRole === 'all'
  );
  const unreadCount = roleFilteredNotifications.filter((n) => !n.read).length;

  const verifiedWatches = watches.filter((w) => w.status === 'Verified' || w.status === 'Listed' || w.status === 'Sold');
  const samplePublicWatchId = verifiedWatches[0]?.tmqcWatchId || 'TMQC-W-2026-00184';

  return (
    <header
      id="app-header"
      className={`sticky top-0 z-40 backdrop-blur-xl transition-colors duration-500 shadow-[0_4px_25px_rgba(0,0,0,0.85)] ${
        isHeritage
          ? 'bg-[#061811]/95 border-b border-[#C9A050]/30 text-[#FAF7EE]'
          : 'bg-[#08090E]/95 border-b border-[#D4AF37]/25 text-[#E5E5E7]'
      }`}
    >
      {/* =========================================================================
          1. COMPACT MOBILE APP HEADER (Target: 360px, 375px, 390px, 412px phones)
          Height: 64px (h-16), clean, regal: [☰]  TRUE MOTION QC  [🔔]
      ========================================================================== */}
      <div className="flex md:hidden items-center justify-between h-16 px-3">
        {/* Left Drawer Menu Button [☰] */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2.5 rounded-xl text-[#C9A050] bg-white/[0.04] border border-[#C9A050]/20 active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          aria-label="Open Navigation Drawer"
          id="mobile-drawer-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Center Compact Branding */}
        <div
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <div
            className={`w-7 h-7 rounded-lg border flex items-center justify-center shadow-sm ${
              isHeritage
                ? 'bg-gradient-to-br from-[#133A29] to-[#071912] border-[#C9A050]/60 text-[#E2C479]'
                : 'bg-gradient-to-br from-[#1C170E] to-[#0E0F14] border-[#D4AF37]/50 text-[#D4AF37]'
            }`}
          >
            <Crown className="w-4 h-4 text-[#E2C479]" />
          </div>
          <div className="text-center">
            <span className="font-luxury font-bold tracking-[0.14em] text-sm text-white">
              TRUE MOTION <span className="text-gold-gradient">QC</span>
            </span>
          </div>
        </div>

        {/* Right Tools: Google Drive Vault, Login Portals & Notification Bell */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openGoogleDriveVault()}
            className="relative p-2.5 rounded-xl text-[#C9A050] bg-white/[0.04] border border-[#C9A050]/20 active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            aria-label="Google Drive Vault"
            title="Google Drive Horological Vault"
          >
            <Cloud className="w-4 h-4 text-[#D4AF37]" />
            <span
              className={`absolute top-2 right-2 w-2 h-2 rounded-full border border-black ${
                driveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
          </button>

          <div className="relative">
            <button
              onClick={() => setLoginMenuOpen(!loginMenuOpen)}
              className="p-2.5 rounded-xl text-[#C9A050] bg-white/[0.04] border border-[#C9A050]/20 active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Separate Login Portals"
              title="Separate Login Pages (Customer, Seller, Admin)"
            >
              <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            </button>

            {/* Mobile Separate Login Pages Dropdown */}
            {loginMenuOpen && (
              <div className="fixed inset-x-3 top-18 bg-[#090C12] border border-[#C9A050]/40 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.95)] p-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-w-sm mx-auto">
                <div className="flex items-center justify-between pb-2 border-b border-[#C5A059]/20 mb-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#D4AF37] font-mono-code">
                    Separate Login Pages
                  </span>
                  <button
                    onClick={() => setLoginMenuOpen(false)}
                    className="text-xs text-[#8E8B80] hover:text-white p-1"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-1.5">
                  <button
                    onClick={() => {
                      setLoginMenuOpen(false);
                      openAuthPage('customer');
                    }}
                    className="w-full p-2.5 rounded-xl bg-blue-950/20 hover:bg-blue-900/30 border border-blue-500/30 text-left flex items-center gap-2.5 cursor-pointer"
                  >
                    <Crown className="w-4 h-4 text-[#93C5FD]" />
                    <div>
                      <div className="text-xs font-bold text-white">Customer Login Page</div>
                      <div className="text-[9px] text-[#A69B82]">VIP Collector & Orders</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setLoginMenuOpen(false);
                      openAuthPage('seller');
                    }}
                    className="w-full p-2.5 rounded-xl bg-amber-950/20 hover:bg-amber-900/30 border border-[#D4AF37]/30 text-left flex items-center gap-2.5 cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-[#E6CA65]" />
                    <div>
                      <div className="text-xs font-bold text-white">Seller Login Page</div>
                      <div className="text-[9px] text-[#A69B82]">Atelier & Packing Proof</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setLoginMenuOpen(false);
                      openAuthPage('admin');
                    }}
                    className="w-full p-2.5 rounded-xl bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/30 text-left flex items-center gap-2.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                    <div>
                      <div className="text-xs font-bold text-white">Admin Login (Restricted)</div>
                      <div className="text-[9px] text-[#A69B82]">Lead QC Clearance Authority</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="p-2.5 rounded-xl text-[#C9A050] bg-white/[0.04] border border-[#C9A050]/20 active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer relative"
              aria-label="Notifications"
              id="mobile-notification-bell"
            >
              <Bell className="w-5 h-5 text-[#C9A050]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] text-black rounded-full text-[9px] font-bold flex items-center justify-center shadow-md animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

          {/* Mobile Notifications Dropdown */}
          {notifDropdownOpen && (
            <div className="fixed inset-x-3 top-18 bg-[#090C12] border border-[#C9A050]/35 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.95)] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-w-sm mx-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#C5A059]/20">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-xs uppercase tracking-[0.16em] font-bold text-white font-luxury">
                    {currentRole} Alerts
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#1C170E] text-[#D4AF37] font-mono-code font-bold border border-[#D4AF37]/30">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[10px] text-[#E6CA65] hover:text-white font-medium"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    onClick={() => setNotifDropdownOpen(false)}
                    className="text-xs text-[#8C887B] hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-[#C5A059]/15 mt-2 scrollbar-none">
                {roleFilteredNotifications.length === 0 ? (
                  <p className="text-xs text-[#7A7463] py-6 text-center font-light">No dispatch alerts for {currentRole}.</p>
                ) : (
                  roleFilteredNotifications.map((notif) => (
                    <div
                      key={notif.notificationId}
                      onClick={() => markNotificationRead(notif.notificationId)}
                      className={`py-2.5 px-2 rounded-xl cursor-pointer transition ${
                        notif.read ? 'opacity-50' : 'bg-white/[0.03] border border-[#C5A059]/15'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {notif.title}
                        </span>
                        <span className="text-[9px] text-[#8C887B] font-mono-code">
                          {notif.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A69B82] mt-0.5 leading-tight">
                        {notif.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Mandatory Prototype & Synthetic Demo Data Banner (Desktop + Mobile) */}
      <div
        className={`px-3 py-1.5 text-center text-[10px] sm:text-[11px] font-medium flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 border-b transition-colors duration-700 ${
          isHeritage
            ? 'bg-gradient-to-r from-[#040E0A] via-[#0D281D] to-[#040E0A] border-[#C9A050]/40 text-[#FAF7EE]'
            : 'bg-gradient-to-r from-[#0C0B08] via-[#1A160C] to-[#0C0B08] border-[#C5A059]/30 text-[#DFBF77]'
        }`}
      >
        <span
          className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 animate-pulse ${
            isHeritage ? 'bg-[#C9A050]' : 'bg-[#D4AF37]'
          }`}
        />
        <span className="tracking-[0.14em] uppercase font-mono-code font-bold text-[9px] sm:text-[10px] text-[#E6CA65]">
          SYNTHETIC DEMO DATA — TRUE MOTION QC PROTOTYPE — NOT FOR OPERATIONAL USE
        </span>
        <span className="text-[#C5A059]/50 hidden sm:inline">•</span>
        <span className="text-[#E8DFC8] font-serif italic text-[10px] sm:text-xs hidden md:inline">
          “Know the Watch. Trust the Journey.”
        </span>
      </div>

      <div className="hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo & Royal Horological Insignia */}
            <div className="flex items-center gap-3.5">
              <div
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <div
                  className={`relative w-11 h-11 rounded-lg border flex items-center justify-center shadow-md transition-all duration-300 ${
                    isHeritage
                      ? 'bg-gradient-to-br from-[#123826] via-[#071912] to-[#123826] border-[#C9A050]/70 text-[#E2C479] group-hover:border-[#E2C479]'
                      : 'bg-gradient-to-br from-[#1C170E] via-[#0E0F14] to-[#1C170E] border-[#D4AF37]/50 text-[#D4AF37] group-hover:border-[#D4AF37]'
                  }`}
                >
                  <Crown className="w-5 h-5 text-[#E2C479]" />
                  <div className="absolute -bottom-1 text-[7px] font-mono-code font-bold tracking-tighter bg-[#C9A050] text-black px-1 rounded-sm uppercase">
                    QC
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xl tracking-[0.12em] font-luxury uppercase font-medium ${
                        isHeritage ? 'text-[#FAF7EE]' : 'text-white'
                      }`}
                    >
                      TRUEMOTION <span className="text-gold-gradient font-bold">QC</span>
                    </span>
                    <span
                      className={`text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border font-mono-code font-semibold hidden md:inline-flex items-center gap-1 ${
                        isHeritage
                          ? 'bg-[#0E2C1E] text-[#E2C479] border-[#C9A050]/40'
                          : 'bg-[#16140D] text-[#D4AF37] border-[#D4AF37]/30'
                      }`}
                    >
                      <ShieldCheck className="w-2.5 h-2.5" />
                      {isHeritage ? 'Antique Heritage' : 'Geneva Standard'}
                    </span>
                  </div>
                  <p
                    className={`text-[10px] tracking-[0.22em] uppercase font-light ${
                      isHeritage ? 'text-[#C9A050]' : 'text-[#A69B82]'
                    }`}
                  >
                    {isHeritage
                      ? 'Antique Horology & Archival Provenance Vault'
                      : 'Haute Horlogerie Trust & Custody Authority'}
                  </p>
                </div>
              </div>
            </div>

            {/* Center Search Bar Trigger */}
            <div className="flex-1 max-w-md mx-4">
              <button
                onClick={() => setSearchModalOpen(true)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs transition duration-200 shadow-inner group border ${
                  isHeritage
                    ? 'bg-[#061B13]/90 hover:bg-[#0B291D] text-[#E8DFC8] border-[#C9A050]/30 hover:border-[#C9A050]/60'
                    : 'bg-[#0F1017]/90 hover:bg-[#141620] text-[#8C8F9E] border-[#C5A059]/20 hover:border-[#C5A059]/50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Search className="w-3.5 h-3.5 text-[#C9A050] group-hover:scale-110 transition-transform" />
                  <span className="font-light tracking-wide">Search Antique Reference, Serial, or Passport...</span>
                </span>
                <kbd className="px-2 py-0.5 text-[10px] bg-[#05150F] text-[#E8DFC8] rounded border border-[#C9A050]/30 font-mono-code">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right Action Tools & Role Switcher */}
            <div className="flex items-center gap-3">
              {/* Salon Aesthetic Switcher */}
              <div className="hidden lg:flex items-center bg-[#051610] p-1 rounded-lg border border-[#C9A050]/35 text-xs shadow-md">
                <button
                  onClick={() => setSalonTheme('heritage-green')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition font-mono-code text-[11px] cursor-pointer ${
                    salonTheme === 'heritage-green'
                      ? 'bg-gradient-to-r from-[#C9A050] via-[#E2C479] to-[#B38734] text-[#071912] font-bold shadow-md'
                      : 'text-[#E8DFC8] hover:text-[#FAF7EE]'
                  }`}
                  title="Deep British Racing Green & Antique Brass Atelier"
                >
                  <span className="w-2 h-2 rounded-full bg-[#123E2A] border border-[#C9A050]" />
                  <span>British Green</span>
                </button>
                <button
                  onClick={() => setSalonTheme('geneva-obsidian')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition font-mono-code text-[11px] cursor-pointer ${
                    salonTheme === 'geneva-obsidian'
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-md'
                      : 'text-[#A0A2B0] hover:text-[#E6CA65]'
                  }`}
                  title="Obsidian Black & 18k Gold Geneva Vault"
                >
                  <span className="w-2 h-2 rounded-full bg-[#07080B] border border-[#D4AF37]" />
                  <span>Obsidian Noir</span>
                </button>
              </div>

              {/* Quick Public QR Scan Portal */}
              <button
                onClick={() => setPublicVerifyWatchId(samplePublicWatchId)}
                className={`hidden xl:flex items-center gap-2 px-3 py-2 text-xs rounded-lg transition font-medium tracking-wide shadow-sm border ${
                  isHeritage
                    ? 'bg-[#082218] hover:bg-[#0F3022] text-[#E2C479] border-[#C9A050]/40'
                    : 'bg-[#0F1017] hover:bg-[#161824] text-[#C5A059] border-[#C5A059]/30'
                }`}
                title="Preview Public QR Verification Page"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Public QR Portal</span>
              </button>

              {/* Google Drive Horological Vault Button */}
              <button
                onClick={() => openGoogleDriveVault()}
                className={`hidden lg:flex items-center gap-2 px-3 py-2 text-xs rounded-lg transition font-medium tracking-wide shadow-sm border cursor-pointer ${
                  isHeritage
                    ? 'bg-[#082218] hover:bg-[#0F3022] text-[#E2C479] border-[#C9A050]/40'
                    : 'bg-[#0F1017] hover:bg-[#161824] text-[#C5A059] border-[#C5A059]/30'
                }`}
                title="Google Drive Horological Vault"
              >
                <div className="relative flex items-center">
                  <Cloud className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span
                    className={`absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full ${
                      driveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                </div>
                <span>Drive Vault</span>
              </button>

              {/* Authenticated Secure Role Badge (Strict Role Separation) */}
              <div className="flex items-center gap-2">
                {currentRole === 'admin' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#072418] border border-[#10B981]/50 text-[#34D399] shadow-sm">
                    <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                    <div className="flex flex-col text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider font-luxury text-white">
                        ADMIN CONSOLE
                      </span>
                      <span className="text-[9px] text-[#34D399] font-mono-code leading-none">
                        QC Master Clearance
                      </span>
                    </div>
                  </div>
                )}

                {currentRole === 'seller' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1C170E] border border-[#D4AF37]/50 text-[#E6CA65] shadow-sm">
                    <Store className="w-4 h-4 text-[#D4AF37]" />
                    <div className="flex flex-col text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider font-luxury text-white">
                        SELLER ATELIER
                      </span>
                      <span className="text-[9px] text-[#E6CA65] font-mono-code leading-none">
                        Merchant Terminal
                      </span>
                    </div>
                  </div>
                )}

                {currentRole === 'customer' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0C1726] border border-[#3B82F6]/50 text-[#93C5FD] shadow-sm">
                    <Crown className="w-4 h-4 text-[#60A5FA]" />
                    <div className="flex flex-col text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider font-luxury text-white">
                        CUSTOMER SALON
                      </span>
                      <span className="text-[9px] text-[#93C5FD] font-mono-code leading-none">
                        VIP Collector
                      </span>
                    </div>
                  </div>
                )}

                {/* DEMO ROLE SWITCHER (Explicitly labeled per Section 3) */}
                <div className="hidden 2xl:flex items-center p-1 rounded-xl bg-black/70 border border-[#D4AF37]/30 text-xs shadow-md">
                  <span className="text-[9px] font-mono-code uppercase tracking-wider text-[#A69B82] px-2 font-bold select-none">
                    DEMO ROLE SWITCHER:
                  </span>
                  <button
                    onClick={() => setCurrentRole('customer')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      currentRole === 'customer'
                        ? 'bg-blue-600 text-white font-bold shadow-sm'
                        : 'text-[#9A9BA8] hover:text-white'
                    }`}
                  >
                    Customer
                  </button>
                  <button
                    onClick={() => setCurrentRole('seller')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      currentRole === 'seller'
                        ? 'bg-[#D4AF37] text-black font-bold shadow-sm'
                        : 'text-[#9A9BA8] hover:text-white'
                    }`}
                  >
                    Seller
                  </button>
                  <button
                    onClick={() => setCurrentRole('admin')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      currentRole === 'admin'
                        ? 'bg-emerald-600 text-white font-bold shadow-sm'
                        : 'text-[#9A9BA8] hover:text-white'
                    }`}
                  >
                    Admin
                  </button>
                </div>

                {/* Dedicated Separate Login Pages Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setLoginMenuOpen(!loginMenuOpen)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-[#17140B] via-[#0E1017] to-[#17140B] hover:border-[#D4AF37]/70 border border-[#D4AF37]/40 text-[#E6CA65] text-xs font-mono-code transition cursor-pointer min-h-[38px] shadow-sm"
                    title="Open Separate Login Pages (Customer, Seller, Admin)"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span className="font-semibold tracking-wide">Separate Login Pages</span>
                    <ChevronDown className="w-3 h-3 text-[#A69B82]" />
                  </button>

                  {loginMenuOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-[#090C12] border border-[#D4AF37]/45 rounded-2xl shadow-[0_20px_70px_rgba(0,0,0,0.98)] p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#C9A050] font-bold px-2 py-1.5 border-b border-white/10 mb-2 flex items-center justify-between">
                        <span>Separate Login Portals</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                      </div>

                      <div className="space-y-1">
                        <button
                          onClick={() => {
                            setLoginMenuOpen(false);
                            openAuthPage('customer');
                          }}
                          className="w-full p-2.5 rounded-xl hover:bg-blue-950/30 border border-transparent hover:border-blue-500/40 transition text-left flex items-center gap-2.5 group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/35 flex items-center justify-center text-[#93C5FD] shrink-0">
                            <Crown className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-[#93C5FD]">Customer Login Page</div>
                            <div className="text-[10px] text-[#8E8B80]">VIP Collector Private Salon</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setLoginMenuOpen(false);
                            openAuthPage('seller');
                          }}
                          className="w-full p-2.5 rounded-xl hover:bg-amber-950/30 border border-transparent hover:border-amber-500/40 transition text-left flex items-center gap-2.5 group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#E6CA65] shrink-0">
                            <Store className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-[#E6CA65]">Seller Login Page</div>
                            <div className="text-[10px] text-[#8E8B80]">Merchant Atelier & GSTIN KYC</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setLoginMenuOpen(false);
                            openAuthPage('admin');
                          }}
                          className="w-full p-2.5 rounded-xl hover:bg-emerald-950/30 border border-transparent hover:border-emerald-500/40 transition text-left flex items-center gap-2.5 group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-[#34D399] shrink-0">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-[#34D399]">Admin Login (Restricted)</div>
                            <div className="text-[10px] text-[#8E8B80]">Lead QC Horologist Authority</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* User Session Pill & Log Out button */}
              <div className="flex items-center gap-2 pl-1">
                <div className="hidden 2xl:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/[0.02] border border-[#C5A059]/15">
                  <div className="w-5 h-5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[10px] font-bold text-[#E6CA65]">
                    {currentUser.name.charAt(0)}
                  </div>
                  <span className="text-xs text-[#C5BBA4] font-medium truncate max-w-[100px]">
                    {currentUser.name}
                  </span>
                </div>

                <button
                  onClick={logout}
                  className="p-2 text-[#8C887B] hover:text-red-400 hover:bg-red-500/10 rounded-lg border border-[#C5A059]/20 hover:border-red-500/30 transition shadow-sm cursor-pointer"
                  title="Sign Out to Login Page"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {/* Desktop Notification Center */}
              <div className="relative">
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="relative p-2.5 text-[#A0A2B0] hover:text-[#E6CA65] hover:bg-[#141622] rounded-lg border border-[#C5A059]/20 hover:border-[#C5A059]/50 transition shadow-sm cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 text-[#C5A059]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] text-black rounded-full text-[9px] font-bold flex items-center justify-center shadow-md animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-royal-card border border-[#D4AF37]/35 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-[#C5A059]/20">
                      <div className="flex items-center gap-2">
                        <Crown className="w-4 h-4 text-[#D4AF37]" />
                        <span className="text-xs uppercase tracking-[0.16em] font-bold text-white font-luxury">
                          {currentRole} Dispatch
                        </span>
                        {unreadCount > 0 && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#1C170E] text-[#D4AF37] font-mono-code font-bold border border-[#D4AF37]/30">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-[#E6CA65] hover:text-white transition font-medium tracking-wide"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[#C5A059]/15 mt-2 scrollbar-none">
                      {roleFilteredNotifications.length === 0 ? (
                        <p className="text-xs text-[#7A7463] py-6 text-center font-light">No dispatch notifications for {currentRole}.</p>
                      ) : (
                        roleFilteredNotifications.map((notif) => (
                          <div
                            key={notif.notificationId}
                            onClick={() => markNotificationRead(notif.notificationId)}
                            className={`py-3 px-2.5 rounded-xl cursor-pointer transition ${
                              notif.read ? 'opacity-50 hover:opacity-90' : 'bg-[#10121A]/80 hover:bg-[#151824] border border-[#C5A059]/20'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-white tracking-wide">
                                {notif.title}
                              </span>
                              <span className="text-[9px] text-[#8C887B] whitespace-nowrap font-mono-code">
                                {notif.timestamp}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#A69B82] mt-1 leading-relaxed font-light">
                              {notif.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Reset Prototype Button */}
              <button
                onClick={() => {
                  if (confirm('Reset prototype to original synthetic seed data?')) {
                    resetToDemoData();
                  }
                }}
                className="p-2 text-[#555555] hover:text-[#C5A059] hover:bg-[#111111] rounded-lg border border-[#222222] transition cursor-pointer"
                title="Reset Prototype State to Initial Seed"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
