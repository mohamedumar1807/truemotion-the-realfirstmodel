import React from 'react';
import {
  Home,
  Compass,
  ShoppingBag,
  User,
  ListOrdered,
  Package,
  ShieldCheck,
  Scale,
  Sparkles,
  Camera,
  FileCheck,
  AlertTriangle,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MobileBottomNav: React.FC = () => {
  const {
    currentRole,
    mobileNavTab,
    setMobileNavTab,
    setMobileCameraOpen,
    openSellerAICameraVerification,
    salonTheme,
    orders,
    watches,
    disputes,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  const pendingQC = watches.filter(
    (w) => w.status === 'Verification Requested' || w.status === 'Under Verification'
  ).length;
  const activeDisputes = disputes.filter((d) => d.status === 'Open' || d.status === 'Under Review').length;

  // Tab Item Interface
  interface TabItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    isHighlight?: boolean;
    isAction?: boolean;
  }

  // 1. Customer Navigation (Home, Explore, Orders, Issues, Profile)
  const customerTabs: TabItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length > 0 ? orders.length : undefined },
    { id: 'issues', label: 'Issues', icon: AlertTriangle, badge: activeDisputes > 0 ? activeDisputes : undefined },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // 2. Seller Navigation (Home, Listings, Verification, Orders, Profile)
  const sellerTabs: TabItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'listings', label: 'Listings', icon: ListOrdered },
    { id: 'verification', label: 'Verification', icon: Sparkles, isHighlight: true },
    { id: 'orders', label: 'Orders', icon: Package, badge: orders.length > 0 ? orders.length : undefined },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // 3. Admin Navigation (Dashboard, Verification, Users, Disputes, Profile)
  const adminTabs: TabItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
    { id: 'verification', label: 'Verification', icon: FileCheck, badge: pendingQC > 0 ? pendingQC : undefined },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'disputes', label: 'Disputes', icon: Scale, badge: activeDisputes > 0 ? activeDisputes : undefined },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const currentTabs: TabItem[] =
    currentRole === 'customer'
      ? customerTabs
      : currentRole === 'seller'
      ? sellerTabs
      : adminTabs;

  return (
    <nav
      id="mobile-bottom-navigation"
      aria-label="Mobile Navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 transition-colors duration-500 backdrop-blur-xl border-t shadow-[0_-8px_30px_rgba(0,0,0,0.85)] ${
        isHeritage
          ? 'bg-[#061811]/95 border-[#C9A050]/30 text-[#FAF7EE]'
          : 'bg-[#08090E]/95 border-[#D4AF37]/25 text-[#E5E5E7]'
      }`}
    >
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
        {currentTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            mobileNavTab === tab.id ||
            (tab.id === 'dashboard' && mobileNavTab === 'home') ||
            (tab.id === 'home' && (mobileNavTab === 'marketplace' || mobileNavTab === 'home'));

          const handleTabClick = () => {
            if (currentRole === 'seller' && tab.id === 'verification') {
              openSellerAICameraVerification();
            } else if (tab.id === 'verification' && currentRole === 'customer') {
              setMobileCameraOpen(true);
            }
            setMobileNavTab(tab.id);
          };

          return (
            <button
              key={tab.id}
              onClick={handleTabClick}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 min-w-[58px] min-h-[48px] rounded-xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? isHeritage
                    ? 'text-[#C9A050]'
                    : 'text-[#D4AF37]'
                  : 'text-[#8A8F9E] hover:text-[#C5A059]'
              }`}
            >
              {/* Highlight background pill for special action tab (e.g. AI Scan or Add Watch) */}
              {tab.isHighlight || tab.isAction ? (
                <div
                  className={`w-10 h-7 -mt-1 mb-0.5 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95 ${
                    isHeritage
                      ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912]'
                      : 'bg-gradient-to-r from-[#D4AF37] to-[#F5E6B8] text-[#0A0B0E]'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
              ) : (
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.2]' : 'stroke-[1.8]'}`} />
                  {tab.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#D4AF37] text-black font-mono-code text-[9px] font-bold flex items-center justify-center shadow-sm">
                      {tab.badge}
                    </span>
                  )}
                </div>
              )}

              <span
                className={`text-[10px] tracking-wide mt-0.5 font-medium ${
                  isActive
                    ? isHeritage
                      ? 'text-[#FAF7EE] font-bold'
                      : 'text-[#FFFFFF] font-bold'
                    : 'text-[#7E8292]'
                }`}
              >
                {tab.label}
              </span>

              {/* Active dot indicator */}
              {isActive && !tab.isAction && !tab.isHighlight && (
                <span
                  className={`w-1 h-1 rounded-full mt-0.5 animate-pulse ${
                    isHeritage ? 'bg-[#C9A050]' : 'bg-[#D4AF37]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
