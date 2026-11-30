import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Bell,
  Heart,
  Menu,
  ChevronDown,
  ShieldCheck,
  Store,
  UserCheck,
  Sparkles,
  SearchCode,
  LogOut,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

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
    setMobileMenuOpen,
    isAuthenticated,
    openAuthPage,
    logout,
    wishlistWatchIds,
    cartWatchIds,
    setMobileNavTab,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);

  const roleFilteredNotifications = notifications.filter(
    (n) => n.targetRole === currentRole || n.targetRole === 'all'
  );
  const unreadCount = roleFilteredNotifications.filter((n) => !n.read).length;

  const allPortalItems: Array<{
    role: UserRole;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
      { role: 'customer', label: 'Customer Portal', subtitle: 'Shop with evidence & track orders', icon: UserCheck },
      { role: 'seller', label: 'Seller Portal', subtitle: 'KYC, listings & packing proof', icon: Store },
      { role: 'admin', label: 'Admin Portal', subtitle: 'Approvals, badges & final decisions', icon: ShieldCheck },
      { role: 'ai_analyst', label: 'AI Intelligence Portal', subtitle: 'Risk support, OCR & model health', icon: Sparkles },
      { role: 'investigator', label: 'Investigation Team', subtitle: 'Assigned dispute forensics', icon: SearchCode },
    ];

  const isAdminUser = isAuthenticated && currentUser.role === 'admin';
  const portalItems = !isAuthenticated
    ? allPortalItems.filter((p) => p.role === 'customer')
    : isAdminUser
    ? allPortalItems
    : allPortalItems.filter((p) => p.role === currentUser.role);

  const activePortalLabel = portalItems.find((p) => p.role === currentRole)?.label || 'Customer Portal';

  const scrollToSection = (id: string) => {
    if (currentRole !== 'customer') {
      setCurrentRole('customer');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E2D9C8] text-[#1A231E] transition-colors"
    >
      {/* Mobile Header */}
      <div className="flex lg:hidden items-center justify-between h-16 px-3 sm:px-5">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2.5 rounded-xl bg-white border border-[#E2D9C8] text-[#162C22] min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          aria-label="Open Navigation Drawer"
          id="mobile-drawer-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={() => {
            setCurrentRole('customer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#C2561A] text-white flex items-center justify-center shadow-sm">
            <ShoppingBag className="w-4 h-4" />
          </span>
          <span className="font-display font-extrabold text-lg tracking-tight text-[#162C22]">
            TrueMotionQC
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="p-2.5 rounded-xl bg-white border border-[#E2D9C8] text-[#1A231E] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
            aria-label="Search marketplace"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2.5 rounded-xl bg-white border border-[#E2D9C8] text-[#1A231E] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C2561A] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:flex max-w-7xl mx-auto px-6 h-18 items-center justify-between gap-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => {
              setCurrentRole('customer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <span className="w-9 h-9 rounded-xl bg-[#C2561A] text-white flex items-center justify-center shadow-sm group-hover:bg-[#A84712] transition">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <span className="font-display font-extrabold text-xl tracking-tight text-[#162C22]">
              TrueMotionQC
            </span>
          </button>

          {/* Primary Navigation Links */}
          <nav className="flex items-center gap-6 text-sm font-medium text-[#3F4A44]" aria-label="Main Navigation">
            <button
              onClick={() => scrollToSection('catalog-section')}
              className="hover:text-[#C2561A] transition cursor-pointer"
            >
              Shop
            </button>
            <button
              onClick={() => scrollToSection('categories-section')}
              className="hover:text-[#C2561A] transition cursor-pointer"
            >
              Categories
            </button>
            <button
              onClick={() => scrollToSection('how-it-works-section')}
              className="hover:text-[#C2561A] transition cursor-pointer"
            >
              How It Works
            </button>
            {(!isAuthenticated || isAdminUser) && (
              <button
                onClick={() => (isAdminUser ? setCurrentRole('seller') : openAuthPage('seller'))}
                className="hover:text-[#C2561A] transition cursor-pointer"
              >
                For Sellers
              </button>
            )}

            {/* Admin-Only Portal Switcher Dropdown */}
            {isAdminUser && (
            <div className="relative">
              <button
                onClick={() => setPortalsOpen(!portalsOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFE8DC] hover:bg-[#E5DEC9] text-[#162C22] font-semibold text-xs transition cursor-pointer"
              >
                <span>{activePortalLabel}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {portalsOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white border border-[#E2D9C8] rounded-2xl shadow-xl p-2 z-50">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
                    Admin Portal Switcher
                  </div>
                  {portalItems.map((item) => {
                    const Icon = item.icon;
                    const active = currentRole === item.role;
                    return (
                      <button
                        key={item.role}
                        onClick={() => {
                          setCurrentRole(item.role);
                          setPortalsOpen(false);
                        }}
                        className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition cursor-pointer ${active ? 'bg-[#E6F2EB] text-[#162C22]' : 'hover:bg-[#FAF7F2] text-[#1A231E]'
                          }`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[#1B5E3A]' : 'text-[#5C6660]'}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            {item.label}
                            {active && <CheckCircle2 className="w-3 h-3 text-[#1B5E3A]" />}
                          </div>
                          <div className="text-[11px] text-[#5C6660] truncate">{item.subtitle}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="p-2 rounded-full hover:bg-[#EFE8DC] text-[#3F4A44] transition cursor-pointer"
            title="Search Products & Evidence"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setCurrentRole('customer');
              setMobileNavTab('vault');
            }}
            className="relative p-2 rounded-full hover:bg-[#EFE8DC] text-[#3F4A44] transition cursor-pointer"
            title="Saved Wishlist"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlistWatchIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#C2561A] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistWatchIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setCurrentRole('customer');
              setMobileNavTab('vault');
            }}
            className="relative p-2 rounded-full hover:bg-[#EFE8DC] text-[#3F4A44] transition cursor-pointer"
            title="Cart & Orders"
            aria-label="Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartWatchIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#162C22] text-white text-[10px] font-bold flex items-center justify-center">
                {cartWatchIds.length}
              </span>
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-full hover:bg-[#EFE8DC] text-[#3F4A44] transition cursor-pointer"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#C2561A] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2D9C8] rounded-2xl shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EFE8DC]">
                  <span className="text-xs font-bold text-[#162C22]">Notifications</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-semibold text-[#C2561A] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {roleFilteredNotifications.length === 0 ? (
                    <p className="text-xs text-[#5C6660] py-4 text-center">No notifications yet.</p>
                  ) : (
                    roleFilteredNotifications.map((n) => (
                      <div
                        key={n.notificationId}
                        onClick={() => markNotificationRead(n.notificationId)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition ${n.read ? 'bg-[#FAF7F2] border-[#EFE8DC]' : 'bg-[#E6F2EB]/60 border-[#B8DEC7]'
                          }`}
                      >
                        <div className="font-bold text-[#162C22]">{n.title}</div>
                        <p className="text-[#4A554E] mt-0.5 leading-snug">{n.message}</p>
                        <span className="text-[10px] text-[#757E77] mt-1 block">{n.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="h-5 w-[1px] bg-[#E2D9C8] mx-1" />

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthPage('selection')}
                className="px-3.5 py-2 rounded-xl border border-[#D6CCB8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#162C22] transition cursor-pointer"
              >
                {currentUser.name.split(' ')[0]} · Switch Portal
              </button>
              <button
                onClick={resetToDemoData}
                className="p-2 rounded-xl border border-[#D6CCB8] bg-white hover:bg-[#FAF7F2] text-[#5C6660] transition cursor-pointer"
                title="Reset Demo Data"
                aria-label="Reset Demo Data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={logout}
                className="p-2 rounded-xl border border-[#D6CCB8] bg-white hover:bg-[#FEECEC] hover:text-[#9E2A2B] text-[#5C6660] transition cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthPage('customer')}
                className="px-4 py-2 rounded-xl border border-[#D6CCB8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#162C22] transition cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthPage('selection')}
                className="px-4 py-2 rounded-xl bg-[#C2561A] hover:bg-[#A84712] text-white text-xs font-semibold transition shadow-sm cursor-pointer"
              >
                Create Account
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
