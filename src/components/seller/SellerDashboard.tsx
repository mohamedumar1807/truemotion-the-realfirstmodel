import React, { useState, useEffect } from 'react';
import {
  Store,
  Watch as WatchIcon,
  Plus,
  Package,
  Truck,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  Camera,
  ShieldCheck,
  Eye,
  FileCheck,
  Upload,
  Layers,
  Sparkles,
  MapPin,
  Video,
  Crown,
  ChevronLeft,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch, WatchType } from '../../types';
import { PackingVerificationModal } from './PackingVerificationModal';
import { VerificationStatusCard } from '../common/VerificationStatusCard';

export const SellerDashboard: React.FC = () => {
  const {
    watches,
    orders,
    shipments,
    disputes,
    sellers,
    users,
    currentUser,
    proofRecords = [],
    setSelectedProofRecordId,
    addWatch,
    requestVerification,
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedTrackingOrderId,
    setSelectedPackingInspectionOrderId,
    confirmOrder,
    dispatchOrder,
    mobileNavTab,
    setMobileNavTab,
    openSellerAICameraVerification,
  } = useApp();

  const seller = sellers[0]; // Crown & Chrono Vault Ltd
  const sellerUser = users.find((u) => u.userId === seller.userId) || currentUser;

  // Tabs - Section 7: My Listings, Pending Verification, Verified Watches, Sold Watches, Orders, Returns, Profile
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'myListings'
    | 'pendingVerification'
    | 'verifiedWatches'
    | 'soldWatches'
    | 'orders'
    | 'returns'
    | 'profile'
    | 'aiVerification'
    | 'packingRequired'
  >('overview');

  // Sync with mobile bottom navigation tabs
  useEffect(() => {
    if (mobileNavTab === 'home') {
      setActiveTab('overview');
    } else if (mobileNavTab === 'inventory' || mobileNavTab === 'listings') {
      setActiveTab('myListings');
    } else if (mobileNavTab === 'verification') {
      setActiveTab('aiVerification');
    } else if (mobileNavTab === 'consign') {
      setAddModalOpen(true);
    } else if (mobileNavTab === 'orders') {
      setActiveTab('orders');
    } else if (mobileNavTab === 'returns' || mobileNavTab === 'disputes') {
      setActiveTab('returns');
    } else if (mobileNavTab === 'profile') {
      setActiveTab('profile');
    }
  }, [mobileNavTab]);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [packingOrderId, setPackingOrderId] = useState<string | null>(null);

  // Form state for adding watch (Section 8: 12 fields)
  const [brand, setBrand] = useState('Rolex');
  const [model, setModel] = useState('Explorer II');
  const [reference, setReference] = useState('226570');
  const [serial, setSerial] = useState('8K4920M1');
  const [watchType, setWatchType] = useState<WatchType>('TMQC Verified Authentic');
  const [condition, setCondition] = useState('Mint');
  const [movement, setMovement] = useState('Calibre 3285 Automatic');
  const [year, setYear] = useState(2023);
  const [caseSize, setCaseSize] = useState('42mm');
  const [caseMaterial, setCaseMaterial] = useState('Oystersteel 904L');
  const [crystalMaterial, setCrystalMaterial] = useState('Scratch-resistant Sapphire with Cyclops lens');
  const [strapBracelet, setStrapBracelet] = useState('Oystersteel Solid-Link Bracelet with Oysterlock safety clasp');
  const [sourceInfo, setSourceInfo] = useState('Original Authorized Salon Purchase with Stamped Guarantee Card');
  const [dialColor, setDialColor] = useState('Polar White');
  const [price, setPrice] = useState(11500);
  const [description, setDescription] = useState(
    'Full set, pristine condition with original box, papers, swing tags, and manufacturer warranty card.'
  );

  // Filter items for this seller
  const sellerWatches = watches.filter((w) => w.sellerId === seller.sellerId || w.sellerId === 'SELLER-001');
  const sellerOrders = orders.filter((o) => o.sellerId === seller.sellerId || o.sellerId === 'SELLER-001');
  const ordersNeedingPacking = sellerOrders.filter((o) => !o.packingVerified);
  const sellerDisputes = disputes.filter((d) => d.sellerId === seller.sellerId || d.sellerId === 'SELLER-001');

  // Section 7 Subsets
  const pendingVerificationWatches = sellerWatches.filter(
    (w) =>
      w.status === 'Verification Requested' ||
      w.status === 'Under Verification' ||
      w.status === 'Additional Evidence Required'
  );
  const verifiedWatches = sellerWatches.filter((w) => w.status === 'Verified' || w.status === 'Listed');
  const soldWatches = sellerWatches.filter((w) => w.status === 'Sold');

  const totalSalesVolume = sellerOrders.reduce((sum, o) => sum + o.amount, 0);

  const handleAddSubmit = (e: React.FormEvent, launchCamera = false) => {
    e.preventDefault();
    const newW = addWatch({
      sellerId: seller.sellerId,
      brand,
      model,
      reference,
      serial,
      watchType,
      condition,
      movement,
      year: Number(year),
      caseSize,
      caseMaterial,
      dialColor,
      box: true,
      papers: true,
      price: Number(price),
      description: `${description} [Crystal: ${crystalMaterial} | Strap: ${strapBracelet} | Source: ${sourceInfo}]`,
      images: {
        front: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
        dial: 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
        case: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
        crown: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
        back: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
        bracelet: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80',
        serial: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
      },
    });

    requestVerification(newW.watchId);
    setAddModalOpen(false);

    if (launchCamera) {
      openSellerAICameraVerification(newW.watchId);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          MOBILE SELLER HEADER (Visible on mobile screens)
      ========================================================================== */}
      <div className="md:hidden space-y-3 pb-1">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[#D4AF37] text-[10px] font-mono-code font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 text-[#E6CA65]" />
              <span>Merchant Atelier</span>
            </div>
            <h1 className="text-xl font-luxury text-white font-bold tracking-wide mt-0.5">
              {seller.businessName}
            </h1>
            <p className="text-xs text-[#A69B82]">
              Trust Score: <span className="text-gold-gradient font-bold">{seller.trustScore}/100</span> • Sovereign Tier
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openSellerAICameraVerification()}
              className="p-3 rounded-xl bg-[#1A1608] hover:bg-[#251E0D] border border-[#D4AF37]/50 text-[#E6CA65] flex items-center justify-center shadow-md min-w-[44px] min-h-[44px] cursor-pointer"
              title="AI Watch Camera Verification"
            >
              <Camera className="w-5 h-5 text-[#E6CA65]" />
            </button>
            <button
              onClick={() => setAddModalOpen(true)}
              className="p-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs flex items-center justify-center shadow-md min-w-[44px] min-h-[44px] cursor-pointer"
              title="Consign Watch"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Sub-view back button for mobile */}
        {activeTab !== 'overview' && (
          <button
            onClick={() => {
              setActiveTab('overview');
              setMobileNavTab('home');
            }}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.04] border border-[#C5A059]/30 text-[#E6CA65] text-xs font-semibold active:bg-white/[0.08] transition cursor-pointer min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>← Back to Merchant Overview</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          DESKTOP SELLER HEADER (Preserved for md+ screens)
      ========================================================================== */}
      <div className="hidden md:flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#C5A059]/20">
        <div className="flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#1E190E] to-[#0A0B10] text-[#E6CA65] border border-[#C5A059]/40 flex items-center justify-center font-bold shadow-lg shadow-[#C5A059]/10">
            <Crown className="w-7 h-7 text-[#E6CA65]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-luxury tracking-wide text-white">
                {seller.businessName}
              </h1>
              <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] font-mono-code border border-[#D4AF37]/40 flex items-center gap-1 font-bold uppercase tracking-widest">
                <ShieldCheck className="w-3 h-3" /> {seller.verificationStatus} Merchant
              </span>
            </div>
            <p className="text-xs text-[#A69B82] mt-1 font-light tracking-wide">
              Certified Haute Horlogerie Salon • Sovereign Trust Score: <strong className="text-gold-gradient font-mono-code">{seller.trustScore}/100</strong> • {seller.totalSales} Certified Deliveries
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => openSellerAICameraVerification()}
            className="px-4 py-2.5 rounded-xl bg-[#1A1608] hover:bg-[#251E0D] border border-[#D4AF37]/50 text-[#E6CA65] font-bold text-xs flex items-center gap-2 transition cursor-pointer min-h-[44px]"
          >
            <Camera className="w-4 h-4 text-[#D4AF37]" />
            <span>AI Watch Camera Verification</span>
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs flex items-center gap-2 shadow-[0_4px_20px_rgba(212,175,55,0.25)] transition uppercase tracking-wider cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4 text-black stroke-[3]" />
            <span>Consign Timepiece for QC</span>
          </button>
        </div>
      </div>

      {/* Navigation Pills (Desktop only) - Section 7 Tabs */}
      <div className="hidden md:flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('myListings')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'myListings' || activeTab === 'myWatches'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          My Listings ({sellerWatches.length})
        </button>
        <button
          onClick={() => setActiveTab('pendingVerification')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'pendingVerification'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Pending Verification ({pendingVerificationWatches.length})
        </button>
        <button
          onClick={() => setActiveTab('verifiedWatches')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'verifiedWatches'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Verified Watches ({verifiedWatches.length})
        </button>
        <button
          onClick={() => setActiveTab('soldWatches')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'soldWatches'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Sold Watches ({soldWatches.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Orders ({sellerOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`px-3.5 py-2 rounded-lg font-medium transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'returns' || activeTab === 'disputes'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Returns ({sellerDisputes.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3.5 py-2 rounded-lg font-medium transition cursor-pointer whitespace-nowrap ${
            activeTab === 'profile' || activeTab === 'payouts'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setActiveTab('aiVerification')}
          className={`px-3 py-2 rounded-lg font-medium transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ml-auto ${
            activeTab === 'aiVerification'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : 'bg-[#151208] text-[#E6CA65] hover:text-[#FFF] border border-[#D4AF37]/35'
          }`}
        >
          <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>AI Camera</span>
        </button>
        <button
          onClick={() => setActiveTab('packingRequired')}
          className={`px-3 py-2 rounded-lg font-medium transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'packingRequired'
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
              : ordersNeedingPacking.length > 0
              ? 'bg-[#2B1010] text-[#FCA5A5] border border-[#772525] font-semibold'
              : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Packing ({ordersNeedingPacking.length})</span>
        </button>
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* =========================================================================
              MOBILE OVERVIEW STACKED ACTION CARDS (360px - 412px responsive)
          ========================================================================== */}
          <div className="md:hidden space-y-3.5">
            {/* Action 0: AI Watch Verification */}
            <div
              onClick={() => openSellerAICameraVerification()}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#1E190A] via-[#141208] to-[#1E190A] border border-[#D4AF37]/50 active:scale-[0.99] transition shadow-lg cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-wider font-mono-code text-[11px] font-bold text-gold-gradient">
                  AI Watch Verification
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#2A200E] border border-[#D4AF37]/40 text-[#E6CA65] text-[9px] font-mono-code font-bold uppercase">
                  Real Camera
                </span>
              </div>
              <div className="text-xl font-luxury font-bold text-white my-1">
                Real Device Camera Intake
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#D4AF37]/15">
                <span className="text-xs text-[#E6CA65] font-semibold flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Start 6-Step Gemini Inspection →</span>
                </span>
                <span className="text-[10px] text-[#8C887B]">Multimodal QC</span>
              </div>
            </div>

            {/* Action 1: Consign Watch Button */}
            <button
              onClick={() => setAddModalOpen(true)}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] text-black font-bold text-sm flex items-center justify-between shadow-lg active:scale-[0.99] transition min-h-[48px] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Plus className="w-5 h-5 stroke-[3]" />
                <span>Consign New Timepiece</span>
              </span>
              <span className="text-xs bg-black/20 px-2.5 py-1 rounded-lg">
                Start QC →
              </span>
            </button>

            {/* Action 2: My Inventory */}
            <div
              onClick={() => {
                setActiveTab('myWatches');
                setMobileNavTab('inventory');
              }}
              className="w-full p-4 rounded-2xl bg-[#0C0E14] border border-[#C5A059]/30 active:scale-[0.99] transition shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-wider font-mono-code text-[11px] text-[#D8D4CA] font-medium">Vault Inventory</span>
                <WatchIcon className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-gold-gradient my-1.5">
                {sellerWatches.length} Timepieces
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#C5A059]/15">
                <span className="text-xs text-[#E6CA65] font-semibold">
                  Manage Inventory →
                </span>
                <span className="text-[10px] text-[#8C887B]">
                  {pendingVerificationWatches.length} under QC
                </span>
              </div>
            </div>

            {/* Action 3: Packing Video Inspections */}
            <div
              onClick={() => setActiveTab('packingRequired')}
              className={`w-full p-4 rounded-2xl border active:scale-[0.99] transition shadow-md cursor-pointer ${
                ordersNeedingPacking.length > 0
                  ? 'bg-[#1C1111] border-[#F87171]/40'
                  : 'bg-[#0C0E14] border-[#C5A059]/30'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-wider font-mono-code text-[11px] font-medium text-[#D8D4CA]">
                  Packing Video Verifications
                </span>
                <Camera className={`w-4 h-4 ${ordersNeedingPacking.length > 0 ? 'text-[#F87171]' : 'text-[#D4AF37]'}`} />
              </div>
              <div className={`text-3xl font-bold font-mono-code my-1.5 ${ordersNeedingPacking.length > 0 ? 'text-[#F87171]' : 'text-white'}`}>
                {ordersNeedingPacking.length} Awaiting Video
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#C5A059]/15">
                <span className="text-xs text-[#E6CA65] font-semibold">
                  Record Tamper Video →
                </span>
                <span className="text-[10px] text-[#8C887B]">Mandatory for dispatch</span>
              </div>
            </div>

            {/* Action 4: Active Orders */}
            <div
              onClick={() => {
                setActiveTab('orders');
                setMobileNavTab('orders');
              }}
              className="w-full p-4 rounded-2xl bg-[#0C0E14] border border-[#C5A059]/30 active:scale-[0.99] transition shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-wider font-mono-code text-[11px] text-[#D8D4CA] font-medium">Active Orders</span>
                <Package className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-white my-1.5">
                {sellerOrders.length} Orders
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#C5A059]/15">
                <span className="text-xs text-[#E6CA65] font-semibold">
                  View Orders & Armored Logistics →
                </span>
                <span className="text-[10px] text-[#8C887B]">Protected by Escrow</span>
              </div>
            </div>

            {/* Action 5: Escrow & Payouts */}
            <div
              onClick={() => setActiveTab('payouts')}
              className="w-full p-4 rounded-2xl bg-[#0C0E14] border border-[#C5A059]/30 active:scale-[0.99] transition shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-wider font-mono-code text-[11px] text-[#D8D4CA] font-medium">Escrow Vault Volume</span>
                <DollarSign className="w-4 h-4 text-[#34D399]" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-[#34D399] my-1.5">
                ${sellerOrders.reduce((sum, o) => sum + o.amount, 0).toLocaleString()}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#C5A059]/15">
                <span className="text-xs text-[#34D399] font-semibold">
                  View Payout Vault →
                </span>
                <span className="text-[10px] text-[#8C887B]">Dual-Sided Release</span>
              </div>
            </div>
          </div>

          {/* Top Metrics Cards (Desktop only) */}
          <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-2xl bg-royal-card space-y-1.5">
              <span className="text-[10px] text-[#A69B82] uppercase tracking-[0.2em] font-mono-code">Total Consigned</span>
              <div className="text-3xl font-bold font-mono-code text-white">{sellerWatches.length}</div>
              <p className="text-[11px] text-[#8C887B]">
                {pendingVerificationWatches.length} under QC review
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-royal-card space-y-1.5">
              <span className="text-[10px] text-[#A69B82] uppercase tracking-[0.2em] font-mono-code">Packing Required</span>
              <div className="text-3xl font-bold font-mono-code text-[#F87171]">
                {ordersNeedingPacking.length}
              </div>
              <p className="text-[11px] text-[#F87171]/80">Pending tamper camera proof</p>
            </div>

            <div className="p-6 rounded-2xl bg-royal-card space-y-1.5">
              <span className="text-[10px] text-[#A69B82] uppercase tracking-[0.2em] font-mono-code">Escrow Volume</span>
              <div className="text-3xl font-bold font-mono-code text-gold-gradient">
                ${totalSalesVolume.toLocaleString()}
              </div>
              <p className="text-[11px] text-[#8C887B]">Protected by TrueMotion Shield</p>
            </div>

            <div className="p-6 rounded-2xl bg-royal-card space-y-1.5">
              <span className="text-[10px] text-[#A69B82] uppercase tracking-[0.2em] font-mono-code">Merchant Trust Score</span>
              <div className="text-3xl font-bold font-mono-code text-gold-gradient">
                {seller.trustScore}%
              </div>
              <p className="text-[11px] text-[#8C887B]">Tier 1 Certified Horological Vault</p>
            </div>
          </div>

          {/* Section 4: Seller Protection Highlights */}
          <div className="p-7 rounded-2xl bg-royal-card space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-gradient font-mono-code uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>TrueMotion QC Sovereign Seller Protection Policy</span>
            </div>
            <p className="text-xs text-[#A69B82] leading-relaxed font-light">
              TrueMotion QC is designed to actively protect ethical merchants against fraud and bad-faith buyer claims:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#0B0C12] border border-[#C5A059]/20 text-[#D8D4CA] space-y-1">
                <strong className="text-gold-gradient block mb-1 uppercase font-mono-code text-[11px] tracking-wider">Fake Payment Claims</strong>
                <span className="text-[11px] text-[#8C887B] block leading-relaxed">
                  Escrow funds verified and locked before seller receives dispatch approval.
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#0B0C12] border border-[#C5A059]/20 text-[#D8D4CA] space-y-1">
                <strong className="text-gold-gradient block mb-1 uppercase font-mono-code text-[11px] tracking-wider">False Damage Claims</strong>
                <span className="text-[11px] text-[#8C887B] block leading-relaxed">
                  Original 7-stage intake high-res macro photos prove pre-existing condition.
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#0B0C12] border border-[#C5A059]/20 text-[#D8D4CA] space-y-1">
                <strong className="text-gold-gradient block mb-1 uppercase font-mono-code text-[11px] tracking-wider">Return Substitution</strong>
                <span className="text-[11px] text-[#8C887B] block leading-relaxed">
                  Customer returns undergo optical serial and rehaut OCR checks before refund release.
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#0B0C12] border border-[#C5A059]/20 text-[#D8D4CA] space-y-1">
                <strong className="text-gold-gradient block mb-1 uppercase font-mono-code text-[11px] tracking-wider">Package Tamper Proof</strong>
                <span className="text-[11px] text-[#8C887B] block leading-relaxed">
                  6-step pre-shipment packing video & tamper-seal photo legally binds shipment.
                </span>
              </div>
            </div>
          </div>

          {/* Urgent Action Banner if Packing Needed */}
          {ordersNeedingPacking.length > 0 && (
            <div className="p-4 rounded-xl bg-[#1c0c0c] border border-[#441a1a] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#2b1212] text-[#f87171] flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#fca5a5]">
                    Pre-Shipment Packing Verification Required ({ordersNeedingPacking.length} Orders)
                  </h4>
                  <p className="text-xs text-[#f87171]/80">
                    Record the 6-step tamper packaging proof to unlock the armored courier shipping label.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPackingOrderId(ordersNeedingPacking[0].orderId)}
                className="px-4 py-2 rounded-lg bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-semibold transition shadow-lg shrink-0 uppercase tracking-wider"
              >
                Launch Packing Camera
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB: MY LISTINGS (Section 7) */}
      {(activeTab === 'myListings' || activeTab === 'myWatches') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
              My Consigned Listings ({sellerWatches.length})
            </h3>
            <button
              onClick={() => setAddModalOpen(true)}
              className="text-xs text-[#C5A059] hover:text-[#e0c07d] font-semibold flex items-center gap-1 uppercase tracking-wider cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Consign New Watch</span>
            </button>
          </div>

          <div className="space-y-3">
            {sellerWatches.map((w) => (
              <div
                key={w.watchId}
                className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222222] hover:border-[#C5A059]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={w.images.front}
                    alt={w.model}
                    className="w-16 h-16 object-cover rounded-lg border border-[#222222]"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code font-bold text-[#C5A059]">{w.tmqcWatchId}</span>
                      <VerificationStatusCard watch={w} variant="badge" />
                    </div>
                    <h4 className="text-sm font-serif italic text-white mt-0.5">
                      {w.brand} {w.model}
                    </h4>
                    <p className="text-[#777777]">
                      Ref: {w.reference} • Serial: {w.serialMasked} • ${w.price.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap justify-end">
                  <button
                    onClick={() => openSellerAICameraVerification(w.watchId)}
                    className="px-3 py-1.5 rounded-lg bg-[#19150B] hover:bg-[#251E0E] text-[#E6CA65] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{w.aiInspectionReport ? 'Re-Verify with AI' : 'AI Camera Verification'}</span>
                  </button>
                  <button
                    onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                    className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium transition cursor-pointer"
                  >
                    View Journey
                  </button>
                  {w.status === 'Verified' || w.status === 'Listed' ? (
                    <>
                      {proofRecords.some((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId) && (
                        <button
                          onClick={() => {
                            const pr = proofRecords.find((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId);
                            if (pr) setSelectedProofRecordId(pr.proofId);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-1 transition uppercase tracking-wider cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Proof Record</span>
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedPassportId(w.watchId)}
                        className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#C5A059] text-[#C5A059] hover:text-black border border-[#C5A059]/30 text-xs font-semibold transition uppercase tracking-wider cursor-pointer"
                      >
                        Passport
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PENDING VERIFICATION (Section 7) */}
      {activeTab === 'pendingVerification' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0B1728]/80 border border-[#10B981]/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono-code uppercase font-bold text-emerald-400 block tracking-wider">
                OWNERSHIP & DIGITAL SCREENING PROTOCOL
              </span>
              <p className="text-[#D8D4CA] mt-1 text-xs leading-relaxed">
                You retain physical custody of the watch. TrueMotion QC AI screens your optical evidence; the Admin reviews that evidence digitally to authorize listing. Physical shipment to Admin is required ONLY upon dispute/return arbitration.
              </p>
            </div>
            <button
              onClick={() => openSellerAICameraVerification()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs shrink-0 uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
            >
              <Camera className="w-4 h-4" />
              <span>Capture Missing Views</span>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
              Watches Awaiting Verification ({pendingVerificationWatches.length})
            </h3>
          </div>

          <div className="space-y-3">
            {pendingVerificationWatches.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#888] bg-[#0A0D14] rounded-xl border border-white/5">
                All submitted timepieces have completed Admin verification.
              </div>
            ) : (
              pendingVerificationWatches.map((w) => (
                <div
                  key={w.watchId}
                  className="p-4 rounded-xl bg-[#0f0f0f] border border-amber-500/30 hover:border-amber-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={w.images.front}
                      alt={w.model}
                      className="w-16 h-16 object-cover rounded-lg border border-[#222222]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code font-bold text-[#C5A059]">{w.tmqcWatchId}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-500/40 text-[10px] font-mono-code font-bold uppercase">
                          {w.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-serif italic text-white mt-0.5">
                        {w.brand} {w.model}
                      </h4>
                      <p className="text-[#777777]">
                        Ref: {w.reference} • Serial: {w.serialMasked} • ${w.price.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => openSellerAICameraVerification(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#19150B] hover:bg-[#251E0E] text-[#E6CA65] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{w.aiInspectionReport ? 'Update Evidence' : 'Launch AI Camera'}</span>
                    </button>
                    <button
                      onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium transition cursor-pointer"
                    >
                      View Dossier
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: VERIFIED WATCHES (Section 7) */}
      {activeTab === 'verifiedWatches' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
              QC Verified & Certified Inventory ({verifiedWatches.length})
            </h3>
            <span className="text-[11px] text-emerald-400 font-mono-code flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Cryptographic TMQC Passports Active
            </span>
          </div>

          <div className="space-y-3">
            {verifiedWatches.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#888] bg-[#0A0D14] rounded-xl border border-white/5">
                No watches currently in verified status.
              </div>
            ) : (
              verifiedWatches.map((w) => (
                <div
                  key={w.watchId}
                  className="p-4 rounded-xl bg-[#0f0f0f] border border-emerald-500/30 hover:border-emerald-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={w.images.front}
                      alt={w.model}
                      className="w-16 h-16 object-cover rounded-lg border border-[#222222]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code font-bold text-[#C5A059]">{w.tmqcWatchId}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono-code font-bold uppercase">
                          QC VERIFIED
                        </span>
                      </div>
                      <h4 className="text-sm font-serif italic text-white mt-0.5">
                        {w.brand} {w.model}
                      </h4>
                      <p className="text-[#777777]">
                        Ref: {w.reference} • Serial: {w.serialMasked} • ${w.price.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap justify-end">
                    {proofRecords.some((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId) && (
                      <button
                        onClick={() => {
                          const pr = proofRecords.find((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId);
                          if (pr) setSelectedProofRecordId(pr.proofId);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-1 transition uppercase tracking-wider cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Proof Record</span>
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedPassportId(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#C5A059] text-[#C5A059] hover:text-black border border-[#C5A059]/30 text-xs font-semibold transition uppercase tracking-wider cursor-pointer"
                    >
                      Passport
                    </button>
                    <button
                      onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium transition cursor-pointer"
                    >
                      Marketplace Card
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: SOLD WATCHES (Section 7) */}
      {activeTab === 'soldWatches' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
              Completed Sales & Disbursed Watches ({soldWatches.length})
            </h3>
            <span className="text-[11px] text-[#A69B82] font-mono-code">
              Lifetime Sales: ${totalSalesVolume.toLocaleString()}
            </span>
          </div>

          <div className="space-y-3">
            {soldWatches.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#888] bg-[#0A0D14] rounded-xl border border-white/5">
                No watches currently recorded in Sold status.
              </div>
            ) : (
              soldWatches.map((w) => (
                <div
                  key={w.watchId}
                  className="p-4 rounded-xl bg-[#0f0f0f] border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={w.images.front}
                      alt={w.model}
                      className="w-16 h-16 object-cover rounded-lg border border-[#222222]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code font-bold text-[#C5A059]">{w.tmqcWatchId}</span>
                        <span className="px-2 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-500/40 text-[10px] font-mono-code font-bold uppercase">
                          SOLD & TRANSFERRED
                        </span>
                      </div>
                      <h4 className="text-sm font-serif italic text-white mt-0.5">
                        {w.brand} {w.model}
                      </h4>
                      <p className="text-[#777777]">
                        Ref: {w.reference} • Sold Price: ${w.price.toLocaleString()} • Payout Settled
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => setSelectedPassportId(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#C5A059] text-[#C5A059] hover:text-black border border-[#C5A059]/30 text-xs font-semibold transition uppercase tracking-wider cursor-pointer"
                    >
                      Transferred Passport
                    </button>
                    <button
                      onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium transition cursor-pointer"
                    >
                      Audit Trail
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: AI WATCH VERIFICATION STUDIO */}
      {activeTab === 'aiVerification' && (
        <div className="space-y-6">
          {/* Hero Studio Banner */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1E190E] via-[#121008] to-[#0A0B0E] border border-[#D4AF37]/50 shadow-[0_10px_35px_rgba(0,0,0,0.7)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2A210D] border border-[#D4AF37]/40 text-[#E6CA65] text-xs font-mono-code font-bold uppercase tracking-wider">
                <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Real Device Camera • Gemini Multimodal Vision</span>
              </div>
              <h3 className="text-2xl font-luxury font-bold text-white tracking-wide">
                AI Watch Verification Studio
              </h3>
              <p className="text-xs text-[#C5BFB0] leading-relaxed">
                Capture high-resolution optical evidence across all 6 required inspection perspectives using your device camera. Our server-side Gemini multimodal vision engine inspects dial typography, rehaut serial OCR, case chamfers, and gasket tolerances before forwarding to TMQC Admin Horologists for final cryptographic sign-off.
              </p>
            </div>

            <button
              onClick={() => openSellerAICameraVerification()}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_4px_25px_rgba(212,175,55,0.35)] transition cursor-pointer flex items-center gap-2.5 shrink-0"
            >
              <Camera className="w-5 h-5 stroke-[2.5]" />
              <span>Launch Live Camera Intake</span>
            </button>
          </div>

          {/* 6 Perspectives Protocol Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h4 className="font-mono-code font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>6-Perspective Forensic Intake Protocol</span>
              </h4>
              <span className="text-[11px] text-[#8C887B]">Standardized Micro-Inspection Guidelines</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 1/6</span>
                  <span className="text-[#34D399]">MANDATORY</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Front / Dial</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Center dial. Analyzes logo serif pad printing, date magnification (2.5x), hour markers, and lume.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 2/6</span>
                  <span className="text-[#34D399]">MANDATORY</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Caseback</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Parallel framing. Examines fluted teeth, caseback hallmarks, and exhibition movement finish.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 3/6</span>
                  <span className="text-[#34D399]">MANDATORY</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Crown / Side</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Focus on fluted knurling, coronet relief, O-ring gasket compression, and lateral satin chamfers.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 4/6</span>
                  <span className="text-[#34D399]">MANDATORY</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Rehaut / Serial</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Focus at 6 o'clock rehaut or between lugs. Isolated OCR serial extraction compared with registry.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 5/6</span>
                  <span className="text-[#34D399]">MANDATORY</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Bracelet / Strap</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Inspects solid end link gap tolerance, coronet relief, clasp engraving, and link screw threads.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono-code text-[#D4AF37] font-bold">
                  <span>VIEW 6/6</span>
                  <span className="text-[#FBBF24]">OPTIONAL</span>
                </div>
                <h5 className="font-semibold text-white text-xs">Accessories</h5>
                <p className="text-[10px] text-[#8C887B] leading-relaxed">
                  Box, papers, warranty card, hangtags, and links. Can be skipped if selling watch-only.
                </p>
              </div>
            </div>
          </div>

          {/* Timepiece Verification Roster */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h4 className="font-mono-code font-bold uppercase tracking-wider text-white">
                Timepiece Verification Roster ({sellerWatches.length})
              </h4>
              <span className="text-[11px] text-[#8C887B]">
                {pendingVerificationWatches.length} Pending Admin Review
              </span>
            </div>

            <div className="space-y-3">
              {sellerWatches.map((w) => (
                <div
                  key={w.watchId}
                  className="p-4 rounded-xl bg-[#0D0F15] border border-[#22242D] hover:border-[#D4AF37]/35 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs transition"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={w.images.front}
                      alt={w.model}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover border border-[#262832]"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-sm">
                          {w.brand} {w.model}
                        </span>
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded font-mono-code font-bold uppercase tracking-wider ${
                            w.status === 'Verified'
                              ? 'bg-[#064E3B] text-[#A7F3D0]'
                              : w.status === 'Verification Requested' || w.status === 'Under Verification'
                              ? 'bg-[#1E190A] text-[#E6CA65] border border-[#D4AF37]/30'
                              : w.status === 'Additional Evidence Required'
                              ? 'bg-[#2A1608] text-[#FB923C] border border-[#FB923C]/50 animate-pulse'
                              : 'bg-[#1F2430] text-[#9194A5]'
                          }`}
                        >
                          {w.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#8C887B] flex items-center gap-3">
                        <span>Ref: <strong className="text-[#C5BFB0] font-mono-code">{w.reference}</strong></span>
                        <span>Serial: <strong className="text-[#C5BFB0] font-mono-code">{w.serial}</strong></span>
                        <span>TMQC: <strong className="text-[#D4AF37] font-mono-code">{w.tmqcWatchId}</strong></span>
                      </div>

                      {/* Admin Note if Additional Evidence Required */}
                      {w.verificationNotes && (
                        <div className="p-2 rounded-lg bg-[#241306] border border-[#FB923C]/40 text-[#FED7AA] text-[11px] mt-1">
                          <span className="font-mono-code font-bold uppercase text-[#FB923C] mr-1">Admin Request:</span>
                          {w.verificationNotes}
                        </div>
                      )}

                      {/* AI inspection pill indicator if present */}
                      {w.aiInspectionReport ? (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[10px] text-[#D4AF37] font-mono-code font-semibold flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                            <span>Gemini AI:</span>
                          </span>
                          <span
                            className={`text-[9px] px-2 py-0.2 rounded font-mono-code font-bold uppercase ${
                              w.aiInspectionReport.inspection_status === 'PASS'
                                ? 'bg-[#064E3B] text-[#34D399]'
                                : w.aiInspectionReport.inspection_status === 'REVIEW_REQUIRED'
                                ? 'bg-[#78350F] text-[#FDE68A]'
                                : 'bg-[#7F1D1D] text-[#FECACA]'
                            }`}
                          >
                            {w.aiInspectionReport.inspection_status.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-[#8C887B]">
                            OCR: <strong className="text-white font-mono-code">{w.aiInspectionReport.ocr_serial_detected || 'Detected'}</strong>
                          </span>
                          <span className="text-[10px] text-[#8C887B]">
                            • Consistency: <strong className="text-white">{w.aiInspectionReport.cross_angle_consistency}</strong>
                          </span>
                        </div>
                      ) : (
                        <div className="text-[10px] text-[#8C887B] pt-0.5 italic">
                          No AI camera intake recorded yet. Use live camera to scan.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-auto flex-wrap justify-end">
                    <button
                      onClick={() => openSellerAICameraVerification(w.watchId)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                        w.status === 'Additional Evidence Required'
                          ? 'bg-[#D97706] hover:bg-[#B45309] text-black font-bold shadow-md'
                          : 'bg-[#19150B] hover:bg-[#251E0E] text-[#E6CA65] border border-[#D4AF37]/50'
                      }`}
                    >
                      <Camera className={`w-3.5 h-3.5 ${w.status === 'Additional Evidence Required' ? 'text-black' : 'text-[#D4AF37]'}`} />
                      <span>
                        {w.status === 'Additional Evidence Required'
                          ? 'Provide Requested Evidence'
                          : w.aiInspectionReport
                          ? 'Re-Inspect with Camera'
                          : 'Start Camera Intake'}
                      </span>
                    </button>
                    {w.aiInspectionReport && (
                      <button
                        onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                        className="px-3.5 py-2 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#D8D4CA] border border-[#333333] text-xs font-medium transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>View AI Report</span>
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                      className="px-3 py-2 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#8C887B] hover:text-white border border-[#222222] text-xs font-medium transition cursor-pointer"
                    >
                      Watch Journey
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TMQC Legal & Forensic Transparency Notice */}
          <div className="p-4 rounded-xl bg-[#08090E] border border-[#22242D] flex items-start gap-3 text-xs text-[#8C887B]">
            <Info className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-mono-code text-white text-xs font-bold uppercase tracking-wider block">
                TMQC Algorithmic Intake & Certified Administrator Authority
              </span>
              <p className="text-[11px] leading-relaxed">
                The Gemini 2.5 Multimodal Horological Vision Engine operates strictly as an auxiliary forensic intake tool. It performs micro-pattern matching, OCR serial character isolation, and optical consistency grading. <strong>Gemini alone never issues a final authenticity certificate.</strong> The complete photographic dossier and AI telemetry are submitted directly to authorized TrueMotion QC horologists, who hold exclusive cryptographic signing authority to approve or reject a timepiece.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PACKING REQUIRED */}
      {activeTab === 'packingRequired' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] text-xs space-y-1">
            <h4 className="font-semibold text-white tracking-wide">Section 18 Pre-Shipment Packing Verification</h4>
            <p className="text-[#888888] leading-relaxed">
              Before an armored courier dispatch label is generated, sellers must photographically register the timepiece and tamper-evident sealing procedure. This creates an unshakeable digital record that protects against dishonest buyer substitution claims.
            </p>
          </div>

          {ordersNeedingPacking.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#666666] border border-dashed border-[#222222] rounded-xl">
              No orders currently waiting for packing verification.
            </div>
          ) : (
            <div className="space-y-3">
              {ordersNeedingPacking.map((o) => (
                <div
                  key={o.orderId}
                  className="p-4 rounded-xl bg-[#0f0f0f] border border-[#441a1a] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code font-bold text-[#f87171]">Order #{o.orderId}</span>
                      <span className="text-[#cccccc]">Watch: {o.tmqcWatchId}</span>
                    </div>
                    <p className="text-white font-medium mt-1">
                      Buyer: {o.shippingAddress.fullName} • Amount: ${o.amount.toLocaleString()}
                    </p>
                    <p className="text-[#777777] text-[11px]">
                      Destination: {o.shippingAddress.city}, {o.shippingAddress.country}
                    </p>
                  </div>

                  <button
                    onClick={() => setPackingOrderId(o.orderId)}
                    className="px-4 py-2 rounded-lg bg-[#b91c1c] hover:bg-[#991b1b] text-white font-semibold text-xs flex items-center gap-2 shadow-lg transition uppercase tracking-wider"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Perform Packing Verification</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-white text-xs">Merchant Order Custody & Fulfillment</h4>
              <p className="text-[#888888] text-[11px] mt-0.5">
                Confirm incoming buyer orders, record 6-step tamper-evident packaging proof, and initiate armored courier pickup.
              </p>
            </div>
            <span className="text-xs font-mono-code text-[#C5A059] px-2.5 py-1 rounded bg-[#141414] border border-[#C5A059]/30">
              {sellerOrders.length} Total Orders
            </span>
          </div>

          <div className="space-y-3">
            {sellerOrders.map((o) => {
              const matchedWatch = watches.find((w) => w.tmqcWatchId === o.tmqcWatchId);
              const isDispatched = o.shipmentStatus === 'In Transit' || o.shipmentStatus === 'Out for Delivery' || o.shipmentStatus === 'Delivered';

              return (
                <div key={o.orderId} className="p-5 rounded-xl bg-[#0f0f0f] border border-[#222222] hover:border-[#333333] transition text-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-[#1c1c1c]">
                    <div className="flex items-center gap-3">
                      {matchedWatch?.images?.front && (
                        <img
                          src={matchedWatch.images.front}
                          alt={matchedWatch.model}
                          className="w-12 h-12 rounded-lg object-cover border border-[#222222]"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code font-bold text-[#C5A059] text-sm">{o.orderId}</span>
                          <span className="text-white font-mono-code text-xs">• {o.tmqcWatchId}</span>
                          {matchedWatch && (
                            <span className="text-[#888888] italic">({matchedWatch.brand} {matchedWatch.model})</span>
                          )}
                        </div>
                        <p className="text-[#777777] text-[11px] mt-0.5">
                          Buyer: <strong className="text-white">{o.shippingAddress?.fullName || 'Marcus Vance'}</strong> • Destination: {o.shippingAddress?.city}, {o.shippingAddress?.state}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold font-mono-code text-white">${o.amount.toLocaleString()}</div>
                      <span className="px-2 py-0.5 rounded bg-[#141414] text-[#C5A059] border border-[#C5A059]/30 font-semibold font-mono-code uppercase text-[10px]">
                        {o.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Status Pills */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#080808] border border-[#1a1a1a] text-[11px]">
                    <div>
                      <span className="text-[#666666] text-[9px] uppercase font-mono-code block">Order Confirmation</span>
                      {o.isConfirmed ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Order Confirmed
                        </span>
                      ) : (
                        <span className="text-amber-400 font-medium flex items-center gap-1 mt-0.5">
                          Pending Confirmation
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[#666666] text-[9px] uppercase font-mono-code block">Packing Verification</span>
                      <span className={`font-semibold flex items-center gap-1 mt-0.5 ${o.packingVerified ? 'text-emerald-400' : 'text-[#e0c07d]'}`}>
                        <Camera className="w-3.5 h-3.5" /> {o.packingVerified ? 'Video Verified' : 'Packing Required'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#666666] text-[9px] uppercase font-mono-code block">Logistics Status</span>
                      <span className={`font-semibold flex items-center gap-1 mt-0.5 ${isDispatched ? 'text-[#C5A059]' : 'text-[#888888]'}`}>
                        <Truck className="w-3.5 h-3.5" /> {o.shipmentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Confirm Order Button */}
                      {!o.isConfirmed ? (
                        <button
                          onClick={() => confirmOrder(o.orderId)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow transition uppercase tracking-wider"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm Order</span>
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded bg-[#0f2316] text-emerald-400 border border-emerald-500/30 font-mono-code font-bold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> CONFIRMED
                        </span>
                      )}

                      {/* Dispatch Order Button */}
                      {!isDispatched ? (
                        <button
                          onClick={() => dispatchOrder(o.orderId)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#b8934b] text-black font-semibold text-xs flex items-center gap-1.5 shadow transition uppercase tracking-wider"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Dispatch Order</span>
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded bg-[#1f190e] text-[#C5A059] border border-[#C5A059]/30 font-mono-code font-bold text-[10px] flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" /> DISPATCHED ({o.shipmentStatus})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Packing Inspection / Recording Button */}
                      {o.packingVerified ? (
                        <button
                          onClick={() => setSelectedPackingInspectionOrderId(o.orderId)}
                          className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#202020] text-[#cccccc] hover:text-white border border-[#2a2a2a] text-xs font-medium flex items-center gap-1.5 transition"
                        >
                          <Video className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Watch Packing Video</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setPackingOrderId(o.orderId)}
                          className="px-3 py-1.5 rounded-lg bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-semibold flex items-center gap-1.5 transition uppercase tracking-wider"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Record Packing</span>
                        </button>
                      )}

                      {/* Track Order Space Button */}
                      <button
                        onClick={() => setSelectedTrackingOrderId(o.orderId)}
                        className="px-3 py-1.5 rounded-lg bg-[#18150d] hover:bg-[#221c10] text-[#C5A059] border border-[#C5A059]/40 text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Track Order Space</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: RETURNS & DISPUTES (Section 7) */}
      {(activeTab === 'returns' || activeTab === 'disputes') && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] text-xs">
            <h4 className="font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Two-Sided Evidence Protection for Sellers</span>
            </h4>
            <p className="text-[#888888] mt-1 leading-relaxed">
              When a buyer initiates a dispute or return, the physical watch is sent directly to TrueMotion QC Admin for 10-touchpoint forensic intake arbitration. The Admin compares the returned timepiece directly against your intake photos and 6-step tamper packaging proof.
            </p>
          </div>

          {sellerDisputes.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#666666] bg-[#0A0D14] rounded-xl border border-white/5">
              No active disputes or returns logged against your consigned inventory.
            </div>
          ) : (
            sellerDisputes.map((d) => (
              <div key={d.disputeId} className="p-5 rounded-xl bg-[#1c0c0c] border border-[#441a1a] text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code font-bold text-[#f87171]">{d.disputeId}</span>
                    <span className="text-[#888888]">• Order {d.orderId}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-[#2b1212] text-[#fca5a5] border border-[#552020] font-mono-code uppercase text-[10px] font-bold">
                    {d.status}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm">{d.issue}</h4>
                  <p className="text-[#cccccc] mt-1">{d.description}</p>
                </div>

                <div className="p-3 rounded-lg bg-[#0a0a0a] border border-[#222222] text-[11px] space-y-1.5">
                  <div className="text-[#C5A059] flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Admin Physical Intake Arbitration</span>
                  </div>
                  <p className="text-[#A69B82]">
                    Watch physical return received at TrueMotion QC Vault. Admin forensic inspection evaluates micro-abrasions, serial font weight, and movement beats against your original seller proof record.
                  </p>
                  {d.aiComparison && (
                    <div className="mt-1 text-[11px] text-[#E6CA65] font-mono-code bg-black/40 p-2 rounded border border-white/5">
                      Cross-Check: {d.aiComparison.statement}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: PROFILE (Section 7 - Seller Verification Information) */}
      {(activeTab === 'profile' || activeTab === 'payouts') && (
        <div className="space-y-6">
          {/* Section 7: Show seller verification information */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0F1420] via-[#090C14] to-[#05070B] border border-[#C5A059]/30 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#1A2234] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] font-serif font-bold text-2xl shadow-inner">
                  {seller.businessName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-serif font-bold text-white tracking-wide">
                      {seller.businessName}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/50 text-emerald-400 font-mono-code text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      {seller.verificationStatus || 'VERIFIED SELLER'}
                    </span>
                  </div>
                  <p className="text-xs text-[#A69B82] mt-0.5">
                    Authorized Horological Atelier • Primary Contact: {sellerUser.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono-code text-[#777] uppercase block tracking-wider">Seller ID</span>
                <span className="font-mono-code text-xs text-[#D4AF37] font-bold">{seller.sellerId}</span>
              </div>
            </div>

            {/* Seller Verification Information Matrix (Section 7) */}
            <div>
              <h4 className="text-xs font-mono-code uppercase font-bold tracking-widest text-[#D4AF37] mb-3">
                Verified Seller Credentials & Business Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Seller Name</span>
                  <span className="font-semibold text-white block">{sellerUser.name}</span>
                  <span className="text-[11px] text-[#A69B82]">Authorized Signatory</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Email</span>
                  <span className="font-mono-code text-white block truncate">{sellerUser.email}</span>
                  <span className="text-[11px] text-emerald-400 font-mono-code flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified Domain
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Phone</span>
                  <span className="font-mono-code text-white block">{sellerUser.phone || '+44 20 7946 0912'}</span>
                  <span className="text-[11px] text-emerald-400 font-mono-code flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> 2FA Secured
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1 sm:col-span-2">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Business Information & Address</span>
                  <span className="font-medium text-white block">{seller.businessName}</span>
                  <p className="text-[11px] text-[#A69B82]">{seller.address}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">GST / VAT Number</span>
                  <span className="font-mono-code font-bold text-amber-400 block">{seller.gstin}</span>
                  <span className="text-[11px] text-emerald-400 font-mono-code flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Tax Validated
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Verification Status</span>
                  <span className="font-bold text-emerald-400 block">Level 3 Enterprise Verified</span>
                  <span className="text-[11px] text-[#A69B82]">Optical AI & Physical Dispute Authorized</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Trust Rating</span>
                  <span className="font-bold text-[#D4AF37] block font-mono-code">{seller.rating} / 5.0</span>
                  <span className="text-[11px] text-[#A69B82]">100% Authentic Pass Rate</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#06080E] border border-white/5 space-y-1">
                  <span className="text-[10px] text-[#777] block uppercase font-mono-code">Lifetime Disbursed Payouts</span>
                  <span className="font-mono-code font-bold text-white block">${(totalSalesVolume * 0.95).toLocaleString()}</span>
                  <span className="text-[11px] text-[#A69B82]">5% TMQC Escrow Fee Net</span>
                </div>
              </div>
            </div>

            {/* Registered Settlement Banking */}
            <div className="pt-4 border-t border-white/10">
              <h4 className="text-xs font-mono-code uppercase font-bold tracking-widest text-[#D4AF37] mb-3">
                Registered Settlement Banking & Escrow Wire
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#080808] p-3 rounded-lg border border-[#222222]">
                  <span className="text-[10px] text-[#666666] block uppercase tracking-wider font-mono-code">Financial Institution</span>
                  <span className="font-medium text-[#cccccc]">{seller.payoutDetails.bankName}</span>
                </div>
                <div className="bg-[#080808] p-3 rounded-lg border border-[#222222]">
                  <span className="text-[10px] text-[#666666] block uppercase tracking-wider font-mono-code">Account Number</span>
                  <span className="font-mono-code font-medium text-[#cccccc]">{seller.payoutDetails.accountNumberMasked}</span>
                </div>
                <div className="bg-[#080808] p-3 rounded-lg border border-[#222222]">
                  <span className="text-[10px] text-[#666666] block uppercase tracking-wider font-mono-code">Routing / Sort Code</span>
                  <span className="font-mono-code font-medium text-[#cccccc]">{seller.payoutDetails.routingNumberMasked}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONSIGN NEW WATCH MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-3xl bg-[#0d0d0d] border border-[#C5A059]/40 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#050505] px-6 py-4 border-b border-[#222222] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#C5A059]" />
                <h3 className="text-xs font-semibold font-mono-code text-white uppercase tracking-widest">
                  CONSIGN WATCH & REQUEST TRUEMOTION QC
                </h3>
              </div>
              <button onClick={() => setAddModalOpen(false)} className="text-[#888888] hover:text-white transition-colors">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Reference Number</label>
                  <input
                    type="text"
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Serial Number (OCR Target)</label>
                  <input
                    type="text"
                    required
                    value={serial}
                    onChange={(e) => setSerial(e.target.value)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Classification Type</label>
                  <select
                    value={watchType}
                    onChange={(e) => setWatchType(e.target.value as WatchType)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  >
                    <option value="TMQC Verified Authentic">TMQC Verified Authentic</option>
                    <option value="TMQC Verified Independent">TMQC Verified Independent</option>
                    <option value="TMQC Homage / Alternative">TMQC Homage / Alternative</option>
                    <option value="Refurbished">Refurbished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Condition</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  >
                    <option value="Unworn / New">Unworn / New</option>
                    <option value="Mint">Mint</option>
                    <option value="Very Good">Very Good</option>
                    <option value="Good">Good</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Movement</label>
                  <input
                    type="text"
                    value={movement}
                    onChange={(e) => setMovement(e.target.value)}
                    placeholder="e.g. Calibre 3285 Automatic"
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Case Material</label>
                  <input
                    type="text"
                    value={caseMaterial}
                    onChange={(e) => setCaseMaterial(e.target.value)}
                    placeholder="e.g. Oystersteel 904L"
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Crystal / Surface Material</label>
                  <input
                    type="text"
                    value={crystalMaterial}
                    onChange={(e) => setCrystalMaterial(e.target.value)}
                    placeholder="e.g. Scratch-resistant Sapphire"
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Strap / Bracelet</label>
                  <input
                    type="text"
                    value={strapBracelet}
                    onChange={(e) => setStrapBracelet(e.target.value)}
                    placeholder="e.g. Oystersteel Solid-Link Bracelet"
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Source Information</label>
                  <input
                    type="text"
                    value={sourceInfo}
                    onChange={(e) => setSourceInfo(e.target.value)}
                    placeholder="e.g. Authorized Salon Purchase / Single Owner"
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Target Asking Price ($ USD)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#888888] mb-1">Description & Condition Notes</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#080808] border border-[#222222] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              {/* Upload Watch Evidence (Section 8) */}
              <div className="space-y-2 pt-2 border-t border-[#222222]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
                    Upload Watch Evidence & Photographic Angles (Section 8)
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono-code">
                    Intake Ready • Evidence Attached
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#080808] border border-dashed border-[#C5A059]/40 flex flex-col items-center justify-center text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#1A1812] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-[#D8D4CA]">
                    Upload watch photos & documents (Dial, Case, Crown, Movement, Caseback, Serial, Box & Papers)
                  </p>
                  <p className="text-[10px] text-[#777]">
                    Drag and drop high-resolution files or click below to launch the camera
                  </p>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[10px] text-[#A69B82]">
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">1. Dial ✓</div>
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">2. Case ✓</div>
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">3. Crown ✓</div>
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">4. Back ✓</div>
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">5. Clasp ✓</div>
                  <div className="p-2 rounded bg-[#0D0F14] border border-[#222222] text-center font-mono-code">6. Serial ✓</div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222222]">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] border border-[#222222] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/50 font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Save Listing
                </button>
                <button
                  type="button"
                  onClick={(e) => handleAddSubmit(e, true)}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shadow-[0_2px_15px_rgba(212,175,55,0.25)] cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-black" />
                  <span>Consign & Launch AI Camera</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PACKING VERIFICATION MODAL */}
      {packingOrderId && (
        <PackingVerificationModal
          orderId={packingOrderId}
          onClose={() => setPackingOrderId(null)}
        />
      )}
    </div>
  );
};
