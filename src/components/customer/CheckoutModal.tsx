import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  CreditCard,
  Lock,
  CheckCircle2,
  Truck,
  Award,
  DollarSign,
  AlertCircle,
  Crown,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch } from '../../types';
import { WatchInsuranceQuoteModal } from '../insurance/WatchInsuranceQuoteModal';

interface CheckoutModalProps {
  watch: Watch;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ watch, onClose, onSuccess }) => {
  const { createOrder, sellers, certificates, setTransactionShieldOpen } = useApp();

  const seller = sellers.find((s) => s.sellerId === watch.sellerId) || sellers[0];
  const certificate = certificates.find((c) => c.watchId === watch.watchId);

  const [fullName, setFullName] = useState('Marcus Vance');
  const [addressLine1, setAddressLine1] = useState('742 Evergreen Terrace');
  const [city, setCity] = useState('Springfield');
  const [state, setState] = useState('IL');
  const [postalCode, setPostalCode] = useState('62704');
  const [country, setCountry] = useState('United States');
  const [paymentMethod, setPaymentMethod] = useState<'wire' | 'card' | 'crypto'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  const estimatedTax = Math.round(watch.price * 0.05);
  const insuredArmoredShipping = 180;
  const totalAmount = watch.price + estimatedTax + insuredArmoredShipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const order = createOrder({
        watchId: watch.watchId,
        tmqcWatchId: watch.tmqcWatchId,
        sellerId: watch.sellerId,
        amount: totalAmount,
        shippingAddress: {
          fullName,
          addressLine1,
          city,
          state,
          postalCode,
          country,
        },
      });

      setIsSubmitting(false);
      setCompletedOrderId(order.orderId);
    }, 1200);
  };

  // Seamless transition to Watch Insurance Quote module immediately post-purchase
  if (completedOrderId) {
    return (
      <WatchInsuranceQuoteModal
        watch={watch}
        orderId={completedOrderId}
        isPostCheckout={true}
        onClose={() => onSuccess(completedOrderId)}
        onPolicyActivated={() => onSuccess(completedOrderId)}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/35 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_30px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.2)] font-bold">
              <Crown className="w-4 h-4 text-[#E6CA65]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold font-luxury tracking-[0.15em] text-white">
                  TRUE MOTION QC SECURE VAULT CHECKOUT
                </h3>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono-code font-bold uppercase tracking-wider bg-[#1A1608] text-[#E6CA65] border border-[#D4AF37]/50">
                  DEMO PAYMENT — PROTOTYPE
                </span>
              </div>
              <p className="text-[10px] text-gold-gradient font-mono-code uppercase tracking-widest font-semibold">
                Sovereign Escrow Protection Shield
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1D2C] transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePlaceOrder} className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Watch Summary Card */}
          <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/30 flex items-center gap-4 shadow-lg">
            <img
              src={watch.images.front}
              alt={watch.model}
              className="w-16 h-16 object-cover rounded-xl border border-[#D4AF37]/40 shadow-sm"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-gold-gradient font-bold text-xs">{watch.tmqcWatchId}</span>
                <span className="px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/35 text-[9px] font-mono-code font-bold uppercase tracking-wider">
                  VERIFIED
                </span>
              </div>
              <h4 className="text-sm font-serif italic text-white truncate mt-0.5">
                {watch.brand} {watch.model}
              </h4>
              <p className="text-[#8C887B] text-[11px] font-mono-code">
                Ref: {watch.reference} • Serial: {watch.serialMasked} • Seller: {seller.businessName}
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-bold text-gold-gradient font-mono-code tracking-wide">
                ${watch.price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Section: Transaction Shield Escrow Promise */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1A160C] via-[#0E1018] to-[#1A160C] border border-[#D4AF37]/30 text-[#D8D4CA] space-y-2 leading-relaxed">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold font-luxury tracking-wide text-gold-gradient text-xs">
                <Lock className="w-4 h-4 text-[#D4AF37]" />
                <span>Dual-Vault Escrow Architecture</span>
              </div>
              <button
                type="button"
                onClick={() => setTransactionShieldOpen(true)}
                className="text-[10px] text-[#D4AF37] hover:text-[#FFF] underline underline-offset-2 font-mono-code cursor-pointer"
              >
                Learn More
              </button>
            </div>
            <p className="text-[11px] text-[#A69B82] font-light">
              Your acquisition funds remain securely impounded in the TrueMotion Escrow Vault. Payout is only dispatched to the seller after your timepiece clears forensic pre-shipment recording, armored courier delivery, and your sovereign 48-hour inspection period.
            </p>
          </div>

          {/* Shipping Address */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-[0.2em] font-mono-code flex items-center gap-1.5 text-gold-gradient">
              <Truck className="w-3.5 h-3.5 text-[#D4AF37]" /> Armored Delivery Destination
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#8C887B] mb-1 font-mono-code">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#090A10] border border-[#D4AF37]/25 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#8C887B] mb-1 font-mono-code">Street Address</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full bg-[#090A10] border border-[#D4AF37]/25 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#8C887B] mb-1 font-mono-code">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#090A10] border border-[#D4AF37]/25 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#8C887B] mb-1 font-mono-code">State / Postal Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-1/3 bg-[#090A10] border border-[#D4AF37]/25 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-2/3 bg-[#090A10] border border-[#D4AF37]/25 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-[0.2em] font-mono-code flex items-center gap-1.5 text-gold-gradient">
              <CreditCard className="w-3.5 h-3.5 text-[#D4AF37]" /> Simulated Escrow Payment Method
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-gradient-to-br from-[#1C170E] to-[#0E1018] border-[#D4AF37] text-[#D4AF37] font-semibold shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                    : 'bg-[#090A10] border-[#D4AF37]/20 text-[#8C887B] hover:text-white'
                }`}
              >
                <CreditCard className="w-5 h-5 mx-auto mb-1.5 text-[#D4AF37]" />
                <span className="block text-[11px] font-luxury">Vault Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('wire')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                  paymentMethod === 'wire'
                    ? 'bg-gradient-to-br from-[#1C170E] to-[#0E1018] border-[#D4AF37] text-[#D4AF37] font-semibold shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                    : 'bg-[#090A10] border-[#D4AF37]/20 text-[#8C887B] hover:text-white'
                }`}
              >
                <DollarSign className="w-5 h-5 mx-auto mb-1.5 text-[#D4AF37]" />
                <span className="block text-[11px] font-luxury">Bank Wire Escrow</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('crypto')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                  paymentMethod === 'crypto'
                    ? 'bg-gradient-to-br from-[#1C170E] to-[#0E1018] border-[#D4AF37] text-[#D4AF37] font-semibold shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                    : 'bg-[#090A10] border-[#D4AF37]/20 text-[#8C887B] hover:text-white'
                }`}
              >
                <Lock className="w-5 h-5 mx-auto mb-1.5 text-[#D4AF37]" />
                <span className="block text-[11px] font-luxury">USDC Vault</span>
              </button>
            </div>
          </div>

          {/* Order Totals Breakdown */}
          <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/25 space-y-2 text-xs">
            <div className="flex justify-between text-[#8C887B]">
              <span>Timepiece Subtotal:</span>
              <span className="font-mono-code text-[#D8D4CA]">${watch.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#8C887B]">
              <span>Insured Armored Express (Malca-Amit / Ferrari):</span>
              <span className="font-mono-code text-[#D8D4CA]">${insuredArmoredShipping}</span>
            </div>
            <div className="flex justify-between text-[#8C887B]">
              <span>Estimated Regulatory / Import Duties:</span>
              <span className="font-mono-code text-[#D8D4CA]">${estimatedTax.toLocaleString()}</span>
            </div>
            <div className="pt-2 border-t border-[#D4AF37]/20 flex justify-between font-bold text-white text-sm">
              <span className="font-luxury tracking-wide">Escrow Total to Impound:</span>
              <span className="font-mono-code text-gold-gradient text-base font-bold">${totalAmount.toLocaleString()}</span>
            </div>

            {/* Post-Purchase Asset Protection Teaser */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-[#A69B82]">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Instant Asset Protection:</span>
              </span>
              <span className="font-mono-code text-[#D4AF37]">
                Quotes from Lloyd&apos;s &amp; Chubb available immediately post-checkout
              </span>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#141724] border border-[#D4AF37]/25 hover:bg-[#1E2336] text-[#D8D4CA] text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl btn-royal-gold text-xs font-bold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4 text-[#0B0D15]" />
              <span>{isSubmitting ? 'Securing Funds in Escrow...' : `Authorize Escrow ($${totalAmount.toLocaleString()})`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
