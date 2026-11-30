import React from 'react';
import {
  X,
  ShoppingBag,
  UserCheck,
  Store,
  ShieldCheck,
  Sparkles,
  SearchCode,
  Search,
  RotateCcw,
  KeyRound,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface MobileDrawerProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentRole,
    setCurrentRole,
    currentUser,
    mobileMenuOpen,
    setMobileMenuOpen,
    setSearchModalOpen,
    resetToDemoData,
    isAuthenticated,
    openAuthPage,
    logout,
  } = useApp();

  const open = isOpen !== undefined ? isOpen : mobileMenuOpen;
  const close = onClose || (() => setMobileMenuOpen(false));

  if (!open) return null;

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    close();
  };

  const allPortals: Array<{ role: UserRole; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { role: 'customer', label: 'Customer Portal', icon: UserCheck },
    { role: 'seller', label: 'Seller Portal', icon: Store },
    { role: 'admin', label: 'Admin Portal', icon: ShieldCheck },
    { role: 'ai_analyst', label: 'AI Intelligence Portal', icon: Sparkles },
    { role: 'investigator', label: 'Investigation Team', icon: SearchCode },
  ];

  const isAdminUser = isAuthenticated && currentUser.role === 'admin';
  const portals = !isAuthenticated
    ? allPortals.filter((p) => p.role === 'customer')
    : isAdminUser
    ? allPortals
    : allPortals.filter((p) => p.role === currentUser.role);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-[#162C22]/50 backdrop-blur-xs" onClick={close} />

      <div className="relative w-[300px] max-w-[85vw] h-full bg-[#FAF7F2] text-[#1A231E] border-r border-[#E2D9C8] flex flex-col z-10 p-5 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2D9C8]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#C2561A] text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div>
              <div className="font-display font-extrabold text-base text-[#162C22]">TrueMotionQC</div>
              <p className="text-[10px] uppercase tracking-wider text-[#5C6660]">Evidence-Based Marketplace</p>
            </div>
          </div>
          <button
            onClick={close}
            className="p-2 rounded-lg text-[#5C6660] hover:text-[#162C22] hover:bg-[#EFE8DC]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-5 space-y-6">
          <div className="p-3.5 rounded-2xl bg-white border border-[#E2D9C8]">
            <div className="text-xs font-bold text-[#162C22]">{currentUser.name}</div>
            <div className="text-[11px] text-[#5C6660] mt-0.5">{currentUser.email}</div>
            <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-[10px] font-bold uppercase">
              {isAuthenticated ? 'Session Active' : 'Guest'}
            </div>
          </div>

          {isAdminUser && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660] mb-2 px-1">
              Admin Portal Switcher
            </div>
            <div className="space-y-1.5">
              {portals.map((p) => {
                const Icon = p.icon;
                const active = currentRole === p.role;
                return (
                  <button
                    key={p.role}
                    onClick={() => handleRoleChange(p.role)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#162C22] text-white'
                        : 'bg-white border border-[#E2D9C8] text-[#1A231E] hover:bg-[#EFE8DC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {p.label}
                    </span>
                    {active && <CheckCircle2 className="w-3.5 h-3.5 text-[#7AE5A6]" />}
                  </button>
                );
              })}
            </div>
          </div>
          )}

          <div className="space-y-2 pt-2 border-t border-[#E2D9C8]">
            <button
              onClick={() => {
                close();
                setSearchModalOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C8] text-xs font-semibold text-[#1A231E]"
            >
              <Search className="w-4 h-4 text-[#C2561A]" />
              Search Marketplace
            </button>
            <button
              onClick={() => {
                close();
                openAuthPage('selection');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C8] text-xs font-semibold text-[#1A231E]"
            >
              <KeyRound className="w-4 h-4 text-[#162C22]" />
              Portal Login & MFA
            </button>
            <button
              onClick={() => {
                resetToDemoData();
                close();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C8] text-xs font-semibold text-[#5C6660]"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
            {isAuthenticated && (
              <button
                onClick={() => {
                  logout();
                  close();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#FEECEC] text-xs font-semibold text-[#9E2A2B]"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
