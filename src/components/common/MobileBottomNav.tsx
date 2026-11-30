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
  FileCheck,
  AlertTriangle,
  Users,
  SearchCode,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MobileBottomNav: React.FC = () => {
  const {
    currentRole,
    mobileNavTab,
    setMobileNavTab,
    openSellerAICameraVerification,
    orders,
    watches,
    disputes,
    investigationCases,
  } = useApp();

  const pendingQC = watches.filter(
    (w) => w.status === 'Verification Requested' || w.status === 'Under Verification'
  ).length;
  const activeDisputes = disputes.filter((d) => d.status === 'Open' || d.status === 'Under Review').length;

  interface TabItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }

  const customerTabs: TabItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Shop', icon: Compass },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length || undefined },
    { id: 'issues', label: 'Disputes', icon: AlertTriangle, badge: activeDisputes || undefined },
    { id: 'profile', label: 'Account', icon: User },
  ];

  const sellerTabs: TabItem[] = [
    { id: 'home', label: 'Overview', icon: Home },
    { id: 'listings', label: 'Listings', icon: ListOrdered },
    { id: 'verification', label: 'Verify', icon: Sparkles },
    { id: 'orders', label: 'Orders', icon: Package, badge: orders.length || undefined },
    { id: 'profile', label: 'KYC', icon: User },
  ];

  const adminTabs: TabItem[] = [
    { id: 'dashboard', label: 'Overview', icon: ShieldCheck },
    { id: 'verification', label: 'Queue', icon: FileCheck, badge: pendingQC || undefined },
    { id: 'users', label: 'Sellers', icon: Users },
    { id: 'disputes', label: 'Disputes', icon: Scale, badge: activeDisputes || undefined },
    { id: 'profile', label: 'Audit', icon: User },
  ];

  const investigatorTabs: TabItem[] = [
    { id: 'home', label: 'Cases', icon: SearchCode, badge: investigationCases.length || undefined },
    { id: 'profile', label: 'Account', icon: User },
  ];

  const aiTabs: TabItem[] = [
    { id: 'home', label: 'AI Engine', icon: Sparkles },
    { id: 'profile', label: 'Account', icon: User },
  ];

  const currentTabs: TabItem[] =
    currentRole === 'customer'
      ? customerTabs
      : currentRole === 'seller'
      ? sellerTabs
      : currentRole === 'admin'
      ? adminTabs
      : currentRole === 'investigator'
      ? investigatorTabs
      : aiTabs;

  return (
    <nav
      id="mobile-bottom-navigation"
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E2D9C8] text-[#1A231E] shadow-[0_-4px_20px_rgba(22,44,34,0.08)]"
    >
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
        {currentTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            mobileNavTab === tab.id ||
            (tab.id === 'dashboard' && mobileNavTab === 'home') ||
            (tab.id === 'home' && (mobileNavTab === 'marketplace' || mobileNavTab === 'home'));

          return (
            <button
              key={tab.id}
              onClick={() => {
                if (currentRole === 'seller' && tab.id === 'verification') {
                  openSellerAICameraVerification();
                }
                setMobileNavTab(tab.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 min-w-[56px] min-h-[46px] rounded-xl transition cursor-pointer ${
                isActive ? 'text-[#C2561A] font-bold' : 'text-[#5C6660] hover:text-[#162C22]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
              {tab.badge && tab.badge > 0 && (
                <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-[#C2561A] text-white text-[9px] font-bold flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
