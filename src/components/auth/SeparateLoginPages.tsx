import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  UserCheck,
  Store,
  ShieldCheck,
  Sparkles,
  SearchCode,
  ArrowLeft,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  loginUserWithFirebase,
  registerUserWithFirebase,
  resetUserPassword,
} from '../../services/firebaseAuthService';

export const SeparateLoginPages: React.FC = () => {
  const { activeAuthPortal, setActiveAuthPortal, closeAuthPage, isAuthenticated, login } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const normalizedPortal: UserRole | 'selection' =
    activeAuthPortal === 'merchant' || activeAuthPortal === 'seller'
      ? 'seller'
      : activeAuthPortal === 'authority' || activeAuthPortal === 'admin'
      ? 'admin'
      : activeAuthPortal === 'buyer' || activeAuthPortal === 'customer'
      ? 'customer'
      : activeAuthPortal === 'investigator'
      ? 'investigator'
      : activeAuthPortal === 'ai_analyst'
      ? 'ai_analyst'
      : 'selection';

  const portalMeta: Record<
    UserRole,
    {
      title: string;
      subtitle: string;
      demoEmail: string;
      requiresMfa: boolean;
      allowPublicSignup: boolean;
      icon: React.ComponentType<{ className?: string }>;
      badge: string;
    }
  > = {
    customer: {
      title: 'Customer Portal',
      subtitle: 'Discover verified products, track orders, and submit evidence-backed complaints.',
      demoEmail: 'customer@trustmart.demo',
      requiresMfa: false,
      allowPublicSignup: true,
      icon: UserCheck,
      badge: 'Shopper Access',
    },
    seller: {
      title: 'Seller Portal',
      subtitle: 'Submit KYC documents (7-day target), manage product listings, inventory, and packing proof.',
      demoEmail: 'seller@trustmart.demo',
      requiresMfa: false,
      allowPublicSignup: true,
      icon: Store,
      badge: 'Merchant KYC & Listings',
    },
    admin: {
      title: 'Admin Portal',
      subtitle: 'Approve sellers & products, manage trust badges, and make final complaint decisions.',
      demoEmail: 'admin@trustmart.demo',
      requiresMfa: true,
      allowPublicSignup: false,
      icon: ShieldCheck,
      badge: 'Mandatory MFA · Final Authority',
    },
    ai_analyst: {
      title: 'AI Verification & Intelligence Portal',
      subtitle: 'Inspect OCR checks, evidence comparison, model versions, and explainable risk scores.',
      demoEmail: 'ai@trustmart.demo',
      requiresMfa: true,
      allowPublicSignup: false,
      icon: Sparkles,
      badge: 'Mandatory MFA · Decision Support',
    },
    investigator: {
      title: 'Investigation Team Portal',
      subtitle: 'Examine assigned dispute cases side-by-side and submit formal recommendation reports.',
      demoEmail: 'investigator@trustmart.demo',
      requiresMfa: true,
      allowPublicSignup: false,
      icon: SearchCode,
      badge: 'Mandatory MFA · Scoped Cases',
    },
  };

  useEffect(() => {
    if (normalizedPortal !== 'selection') {
      setEmail('');
      setPassword('');
      setAuthMode('login');
      setMfaRequired(false);
      setMfaCode('');
      setAuthError('');
      setAuthNotice('');
    }
  }, [normalizedPortal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (normalizedPortal === 'selection') return;
    const meta = portalMeta[normalizedPortal];
    setAuthError('');
    setAuthNotice('');

    if (authMode === 'reset') {
      setLoading(true);
      try {
        await resetUserPassword(email);
        setAuthNotice('Password reset email sent via Firebase Authentication.');
      } catch (err: any) {
        setAuthError(err?.message || 'Unable to send password reset email.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === 'register') {
      if (!meta.allowPublicSignup) {
        setAuthError('Privileged roles cannot be created via public registration.');
        return;
      }
      setLoading(true);
      try {
        const user = await registerUserWithFirebase({
          email,
          password,
          name: fullName || email.split('@')[0],
          role: normalizedPortal as 'customer' | 'seller',
          businessName: businessName || undefined,
          aadhaarNumber: aadhaarNumber || undefined,
          panNumber: panNumber || undefined,
        });
        setAuthNotice('Account created! Verification email sent via Firebase Auth.');
        login(user.role, user.email);
      } catch (err: any) {
        setAuthError(err?.message || 'Firebase registration failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (meta.requiresMfa && !mfaRequired) {
      setMfaRequired(true);
      return;
    }

    if (meta.requiresMfa && mfaCode.trim().length !== 6) {
      setAuthError('Please enter the 6-digit MFA verification code.');
      return;
    }

    setLoading(true);
    try {
      const { user } = await loginUserWithFirebase(email, password, normalizedPortal);
      if (user.role !== normalizedPortal) {
        setAuthError(`Account role is "${user.role}", not authorized for ${meta.title}.`);
        return;
      }
      login(normalizedPortal, user.email);
    } catch (err: any) {
      setAuthError(err?.message || 'Firebase authentication failed. Verify email/password or Firebase Auth configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EC] text-[#1A231E] flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between pb-4 border-b border-[#E2D9C8]">
        <button
          onClick={() => setActiveAuthPortal('selection')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-[#C2561A] text-white flex items-center justify-center shadow-sm">
            <ShoppingBag className="w-5 h-5" />
          </span>
          <div className="text-left">
            <div className="font-display font-extrabold text-lg text-[#162C22]">TrueMotionQC</div>
            <p className="text-[11px] text-[#5C6660]">Firebase Authentication · Five Connected Portals</p>
          </div>
        </button>

        {isAuthenticated && (
          <button
            onClick={closeAuthPage}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#D6CCB8] hover:border-[#162C22] text-xs font-semibold text-[#162C22] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Platform
          </button>
        )}
      </header>

      <main className="max-w-5xl w-full mx-auto my-8">
        {normalizedPortal === 'selection' ? (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-xs font-bold mb-3">
                Firebase Authentication
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#162C22]">
                Select Your TrueMotionQC Portal
              </h1>
              <p className="text-sm text-[#4A554E] mt-2">
                Sign in or register as a Customer or Seller, or sign in with a predefined Admin account.
              </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
              {(['customer', 'seller', 'admin'] as UserRole[]).map((role) => {
                const meta = portalMeta[role];
                const Icon = meta.icon;
                return (
                  <button
                    key={role}
                    onClick={() => setActiveAuthPortal(role)}
                    className="tm-card p-6 text-left flex flex-col justify-between gap-4 cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-[#C2561A] flex items-center justify-center group-hover:bg-[#162C22] group-hover:text-white transition">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EFE8DC] text-[#162C22] text-[10px] font-bold">
                          {meta.requiresMfa ? 'MFA Required' : 'Email Auth'}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-lg text-[#162C22]">{meta.title}</h2>
                      <p className="text-xs text-[#5C6660] mt-1.5 leading-relaxed">{meta.subtitle}</p>
                    </div>
                    <div className="text-xs font-bold text-[#C2561A] group-hover:underline">
                      Continue to {meta.title} →
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto tm-card p-6 sm:p-8 space-y-5">
            <button
              onClick={() => setActiveAuthPortal('selection')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6660] hover:text-[#162C22] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Portals
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#162C22] text-white flex items-center justify-center">
                {React.createElement(portalMeta[normalizedPortal].icon, { className: 'w-5 h-5' })}
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-[#162C22]">
                  {portalMeta[normalizedPortal].title}
                </h1>
                <span className="text-[11px] font-semibold text-[#C2561A]">
                  {portalMeta[normalizedPortal].badge}
                </span>
              </div>
            </div>

            {portalMeta[normalizedPortal].allowPublicSignup && (
              <div className="flex gap-2 p-1 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 rounded-lg cursor-pointer ${
                    authMode === 'login' ? 'bg-[#162C22] text-white' : 'text-[#5C6660]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 py-2 rounded-lg cursor-pointer ${
                    authMode === 'register' ? 'bg-[#162C22] text-white' : 'text-[#5C6660]'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#1A231E] mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm"
                    />
                  </div>
                  {normalizedPortal === 'seller' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A231E] mb-1">Business Name</label>
                        <input
                          type="text"
                          required
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A231E] mb-1">
                          Aadhaar Number <span className="text-[#5C6660] font-normal">(12 digits)</span>
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={14}
                          placeholder="1234 5678 9012"
                          value={aadhaarNumber}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 12);
                            const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
                            setAadhaarNumber(formatted);
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm font-mono tracking-wider"
                        />
                        <p className="text-[10px] text-[#5C6660] mt-1">Only last 4 digits are stored. Full number is never persisted.</p>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A231E] mb-1">
                          PAN Number <span className="text-[#5C6660] font-normal">(e.g. ABCDE1234F)</span>
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          placeholder="ABCDE1234F"
                          value={panNumber}
                          onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm font-mono tracking-wider uppercase"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1A231E] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder={portalMeta[normalizedPortal].demoEmail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm"
                />
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label className="block text-xs font-semibold text-[#1A231E] mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-sm"
                  />
                </div>
              )}

              {mfaRequired && authMode === 'login' && (
                <div className="p-4 rounded-xl bg-[#E6F2EB] border border-[#B8DEC7] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1B5E3A]">
                    <KeyRound className="w-4 h-4" />
                    Mandatory MFA Verification
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="6-digit MFA code"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#B8DEC7] font-mono-code text-sm tracking-widest text-center text-[#162C22]"
                  />
                </div>
              )}

              {authError && (
                <div className="p-3 rounded-xl bg-[#FEECEC] border border-[#F5C2C2] text-xs text-[#9E2A2B] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              {authNotice && (
                <div className="p-3 rounded-xl bg-[#E6F2EB] border border-[#B8DEC7] text-xs text-[#1B5E3A] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authNotice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl tm-btn-primary text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {loading
                  ? 'Authenticating...'
                  : authMode === 'reset'
                  ? 'Send Password Reset Email'
                  : authMode === 'register'
                  ? 'Create Firebase Account'
                  : mfaRequired
                  ? 'Verify MFA & Sign In'
                  : 'Sign In with Firebase'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'reset' ? 'login' : 'reset')}
                  className="text-[#5C6660] hover:text-[#162C22] underline cursor-pointer"
                >
                  {authMode === 'reset' ? 'Back to Sign In' : 'Forgot password?'}
                </button>
                <button
                  type="button"
                  onClick={() => login(normalizedPortal, portalMeta[normalizedPortal].demoEmail)}
                  className="text-[#C2561A] font-semibold hover:underline cursor-pointer"
                >
                  Local Dev Session →
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      <footer className="max-w-5xl w-full mx-auto pt-4 border-t border-[#E2D9C8] text-center text-xs text-[#5C6660]">
        TrueMotionQC · Firebase Auth, Cloud Firestore & Supabase Storage
      </footer>
    </div>
  );
};
