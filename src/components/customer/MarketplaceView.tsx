import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ShieldCheck,
  Sparkles,
  Scale,
  Box,
  Heart,
  ShoppingBag,
  Truck,
  AlertTriangle,
  CheckCircle2,
  Eye,
  QrCode,
  MapPin,
  Plus,
  UserCheck,
  Store,
  SearchCode,
  ArrowRight,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch } from '../../types';
import { CheckoutModal } from './CheckoutModal';
import { ReportProblemModal } from './ReportProblemModal';
import { WatchComparisonModal } from './WatchComparisonModal';
import { WatchComparisonDock } from './WatchComparisonDock';
import { TrustBadge } from '../common/TrustBadge';
import { getProductTrustBadges } from '../../utils/trustBadges';
import { PortalSidebarLayout } from '../common/PortalSidebarLayout';
import { Compass } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Products', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80' },
  { id: 'Horology & Watches', label: 'Watches & Horology', image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&auto=format&fit=crop&q=80' },
  { id: 'Electronics', label: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80' },
  { id: 'Bags & Travel', label: 'Bags & Travel', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=80' },
  { id: 'Home & Living', label: 'Home & Living', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&auto=format&fit=crop&q=80' },
  { id: 'Fashion', label: 'Fashion', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80' },
];

export const MarketplaceView: React.FC = () => {
  const {
    watches,
    sellers,
    orders,
    shipments,
    disputes,
    passports,
    certificates,
    setCurrentRole,
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
    openInsuranceQuote,
    setSelectedTrackingOrderId,
    setSelectedPackingInspectionOrderId,
    approveCustomerPacking,
    confirmOrderDelivery,
    mobileNavTab,
    setMobileNavTab,
    comparisonWatchIds,
    isComparisonOpen,
    setIsComparisonOpen,
    toggleCompareWatch,
    removeCompareWatch,
    clearComparison,
    wishlistWatchIds,
    toggleWishlist,
    cartWatchIds,
    addToCart,
    removeFromCart,
    customerAddresses,
    addCustomerAddress,
    setDefaultAddress,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'browse' | 'orders' | 'cart' | 'addresses'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const [checkoutWatch, setCheckoutWatch] = useState<Watch | null>(null);
  const [disputeWatchId, setDisputeWatchId] = useState<string | null>(null);
  const [comparisonModalViewMode, setComparisonModalViewMode] = useState<'matrix' | 'charts' | 'diff'>('diff');

  // New Address Form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Office');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  useEffect(() => {
    if (mobileNavTab === 'home' || mobileNavTab === 'explore' || mobileNavTab === 'marketplace') {
      setActiveTab('browse');
    } else if (mobileNavTab === 'orders' || mobileNavTab === 'vault') {
      setActiveTab('orders');
    } else if (mobileNavTab === 'issues') {
      setActiveTab('orders');
    } else if (mobileNavTab === 'profile') {
      setActiveTab('addresses');
    }
  }, [mobileNavTab]);

  const brands = useMemo(() => ['all', ...Array.from(new Set(watches.map((w) => w.brand)))], [watches]);

  const filteredWatches = useMemo(() => {
    const list = watches.filter((w) => {
      if (w.status !== 'Listed' && w.status !== 'Verified' && w.status !== 'Sold') return false;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        w.brand.toLowerCase().includes(q) ||
        w.model.toLowerCase().includes(q) ||
        w.reference.toLowerCase().includes(q) ||
        w.tmqcWatchId.toLowerCase().includes(q);
      const cat = w.productCategory || 'Horology & Watches';
      const matchCat = selectedCategory === 'all' || cat === selectedCategory;
      const matchBrand = selectedBrand === 'all' || w.brand === selectedBrand;
      return matchSearch && matchCat && matchBrand;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [watches, searchQuery, selectedCategory, selectedBrand, sortBy]);

  const cartItems = watches.filter((w) => cartWatchIds.includes(w.watchId));

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim()) return;
    addCustomerAddress({
      label: addrLabel || 'Shipping Address',
      recipientName: 'Marcus Vance',
      phone: '+91 98199 43991',
      line1: addrLine,
      city: addrCity,
      state: 'MH',
      postalCode: addrPostal || '400001',
      country: 'India',
      isDefault: customerAddresses.length === 0,
    });
    setAddrLine('');
    setAddrCity('');
    setAddrPostal('');
    setShowAddAddress(false);
  };

  return (
    <div className="space-y-8">
      {/* Compact single-line Customer Portal mode switcher on Browse */}
      {activeTab === 'browse' && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'browse', label: 'Marketplace' },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'cart', label: `Cart (${cartItems.length})` },
              { id: 'addresses', label: `Addresses (${customerAddresses.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#162C22] text-white'
                    : 'bg-white border border-[#E2D9C8] text-[#3F4A44] hover:bg-[#FAF7F2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'browse' && (
        <>
          {/* 1. HERO BANNER (Replicating TrustMart Confidence Marketplace Homepage-1 & -6) */}
          <section className="rounded-3xl bg-[#162C22] text-[#FAF7F2] overflow-hidden shadow-lg border border-[#234234]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-6">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D7DFD9]">
                  <span>Evidence-Based Marketplace</span>
                  <span className="w-8 h-[1px] bg-[#C2561A]" />
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] text-white">
                  Shop with more{' '}
                  <span className="text-[#E88A56] underline decoration-[#C2561A] decoration-4 underline-offset-8">
                    confidence
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-[#D7DFD9] max-w-xl leading-relaxed">
                  A marketplace that verifies sellers within 7 days, checks products separately with real evidence,
                  and handles complaints fairly with human oversight.
                </p>

                {/* Pill Search Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-white rounded-2xl p-1.5 flex items-center gap-2 shadow-md max-w-xl"
                >
                  <Search className="w-4 h-4 text-[#5C6660] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products, brands or reference IDs..."
                    className="flex-1 bg-transparent text-sm text-[#1A231E] placeholder-[#757E77] outline-none py-2 px-1 min-w-0"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#C2561A] hover:bg-[#A84712] text-white text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition"
                  >
                    Search
                  </button>
                </form>

                {/* 3 Hero Trust Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#E88A56] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">Verified Sellers</div>
                      <div className="text-[11px] text-[#B8C7BE]">Identity & business checked</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Box className="w-4 h-4 text-[#E88A56] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">Evidence-Checked Products</div>
                      <div className="text-[11px] text-[#B8C7BE]">Photos, videos & details reviewed</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Scale className="w-4 h-4 text-[#E88A56] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">Fair Complaint Resolution</div>
                      <div className="text-[11px] text-[#B8C7BE]">Investigated by people</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 h-64 lg:h-full min-h-[300px] relative">
                <img
                  src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=900&auto=format&fit=crop&q=80"
                  alt="TrueMotionQC verified package and products"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#162C22] via-[#162C22]/25 to-transparent" />
              </div>
            </div>
          </section>

          {/* 2. 4-STEP TRUST STRIP */}
          <section className="tm-card-warm p-5 sm:p-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#E6F2EB] text-[#1B5E3A] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#162C22]">Seller Verification</h3>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    Identity & business documents reviewed within a 7-calendar-day target.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#F5EFE2] text-[#8A5300] flex items-center justify-center shrink-0">
                  <Box className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#162C22]">Product Verification</h3>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    Each listing is checked separately with its own photos, video, and serial proof.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#FEF5E7] text-[#C2561A] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#162C22]">AI as Support</h3>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    AI analyzes evidence and flags risk (LOW, MEDIUM, HIGH, INSUFFICIENT EVIDENCE).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#EAF1F8] text-[#1E4B7A] flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#162C22]">Human Final Decisions</h3>
                  <p className="text-xs text-[#5C6660] mt-0.5">
                    Investigators examine cases side-by-side and administrators make every final decision.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. SHOP BY CATEGORY */}
          <section id="categories-section" className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2561A]">Explore</span>
                <h2 className="font-display text-2xl font-extrabold text-[#162C22]">Shop by Category</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`group rounded-2xl overflow-hidden border text-left transition cursor-pointer bg-white ${
                      active ? 'border-[#C2561A] ring-2 ring-[#C2561A]/20' : 'border-[#E2D9C8] hover:border-[#162C22]'
                    }`}
                  >
                    <div className="h-24 overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-2.5 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#162C22] truncate">{cat.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5C6660] shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. CURATED FOR YOU / VERIFIED CATALOG */}
          <section id="catalog-section" className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#162C22]">Curated for You</h2>
                <p className="text-sm text-[#5C6660] mt-1">
                  Discover products from verified sellers, with clear and evidence-backed product badges.
                </p>
              </div>

              {/* Filter & Sort Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E2D9C8] text-xs">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#5C6660]" />
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    aria-label="Filter by brand"
                    className="bg-transparent font-semibold text-[#1A231E] outline-none cursor-pointer"
                  >
                    {brands.map((b) => (
                      <option key={b} value={b}>
                        {b === 'all' ? 'All Brands' : b}
                      </option>
                    ))}
                  </select>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C8] text-xs font-semibold text-[#1A231E] outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {filteredWatches.length === 0 ? (
              <div className="tm-card p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-[#162C22]">No matching verified products found.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedBrand('all');
                  }}
                  className="px-4 py-2 rounded-xl tm-btn-forest text-xs cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredWatches.map((watch) => {
                  const seller = sellers.find((s) => s.sellerId === watch.sellerId);
                  const badges = getProductTrustBadges(watch, seller);
                  const isWishlisted = wishlistWatchIds.includes(watch.watchId);
                  const isCompared = comparisonWatchIds.includes(watch.watchId);

                  return (
                    <article
                      key={watch.watchId}
                      className="tm-card overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Product Image + Wishlist */}
                        <div className="relative h-52 bg-[#EFE8DC] overflow-hidden">
                          <img
                            src={watch.images.front}
                            alt={`${watch.brand} ${watch.model}`}
                            onClick={() => setSelectedWatchIdForProfile(watch.watchId)}
                            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                          />
                          <button
                            onClick={() => toggleWishlist(watch.watchId)}
                            aria-label="Save to wishlist"
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-[#E2D9C8] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isWishlisted ? 'fill-[#C2561A] text-[#C2561A]' : 'text-[#5C6660]'
                              }`}
                            />
                          </button>
                          {watch.status === 'Sold' && (
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#162C22] text-white text-[10px] font-bold uppercase">
                              Sold
                            </span>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="p-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                                {watch.brand} · {watch.reference}
                              </div>
                              <h3
                                onClick={() => setSelectedWatchIdForProfile(watch.watchId)}
                                className="font-display font-bold text-base text-[#162C22] hover:text-[#C2561A] cursor-pointer leading-snug"
                              >
                                {watch.model}
                              </h3>
                            </div>
                            <div className="font-display font-extrabold text-base text-[#162C22] whitespace-nowrap">
                              ${watch.price.toLocaleString()}
                            </div>
                          </div>

                          {/* Product-Specific Trust Badges (Hover/Click for scope) */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {badges.slice(0, 3).map((b) => (
                              <TrustBadge key={b.badgeId} type={b.type} size="xs" />
                            ))}
                          </div>

                          <div className="text-[11px] text-[#5C6660]">
                            Seller: <span className="font-semibold text-[#1A231E]">{seller?.businessName || 'Verified Seller'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="px-4 pb-4 pt-2 border-t border-[#F2ECE1] space-y-2">
                        <div className="flex items-center gap-2">
                          <button
                            disabled={watch.status === 'Sold'}
                            onClick={() => setCheckoutWatch(watch)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                              watch.status === 'Sold'
                                ? 'bg-[#EFE8DC] text-[#757E77] cursor-not-allowed'
                                : 'tm-btn-primary'
                            }`}
                          >
                            {watch.status === 'Sold' ? 'Sold Out' : 'Buy Now'}
                          </button>
                          <button
                            disabled={watch.status === 'Sold'}
                            onClick={() => addToCart(watch.watchId)}
                            className="p-2 rounded-xl border border-[#D6CCB8] bg-white hover:bg-[#FAF7F2] text-[#162C22] cursor-pointer disabled:opacity-40"
                            title="Add to Cart"
                            aria-label="Add to Cart"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5C6660]">
                          <button
                            onClick={() => setSelectedWatchIdForProfile(watch.watchId)}
                            className="inline-flex items-center gap-1 hover:text-[#162C22] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Evidence
                          </button>
                          <button
                            onClick={() => setPublicVerifyWatchId(watch.tmqcWatchId)}
                            className="inline-flex items-center gap-1 hover:text-[#162C22] cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            Verify ID
                          </button>
                          <button
                            onClick={() => toggleCompareWatch(watch.watchId)}
                            className={`inline-flex items-center gap-1 cursor-pointer ${
                              isCompared ? 'text-[#C2561A] font-bold' : 'hover:text-[#162C22]'
                            }`}
                          >
                            {isCompared ? 'Compared' : 'Compare'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {/* CUSTOMER ACCOUNT VIEWS WITH LEFT VERTICAL SIDEBAR */}
      {activeTab !== 'browse' && (
        <PortalSidebarLayout
          title="Customer Account"
          activeId={activeTab}
          onSelect={(id) => setActiveTab(id as any)}
          items={[
            { id: 'browse', label: 'Back to Shop', icon: Compass },
            { id: 'orders', label: 'Orders & Disputes', count: orders.length, icon: Truck },
            { id: 'cart', label: 'Cart', count: cartItems.length, icon: ShoppingBag },
            { id: 'addresses', label: 'Addresses', count: customerAddresses.length, icon: MapPin },
          ]}
        >
          {/* ORDERS, DELIVERY CONFIRMATION & COMPLAINTS TAB */}
          {activeTab === 'orders' && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#162C22]">My Orders & Complaints</h2>
              <p className="text-xs text-[#5C6660]">
                Track deliveries, inspect pre-shipment packing proof, confirm delivery, or submit an evidence-backed complaint.
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="tm-card p-8 text-center text-sm text-[#5C6660]">No orders placed yet.</div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const watch = watches.find((w) => w.watchId === order.watchId);
                const shipment = shipments.find((s) => s.orderId === order.orderId);
                const orderDispute = disputes.find((d) => d.orderId === order.orderId);

                return (
                  <div key={order.orderId} className="tm-card p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EFE8DC]">
                      <div>
                        <div className="font-mono-code text-xs font-bold text-[#C2561A]">{order.orderId}</div>
                        <div className="font-display font-bold text-base text-[#162C22]">
                          {watch ? `${watch.brand} ${watch.model}` : order.tmqcWatchId}
                        </div>
                        <div className="text-xs text-[#5C6660]">
                          Amount: ${order.amount.toLocaleString()} · Status:{' '}
                          <span className="font-bold text-[#162C22]">{order.status}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedTrackingOrderId(order.orderId)}
                          className="px-3 py-2 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Track ({shipment?.status || order.status})
                        </button>
                        {order.packingVerified && (
                          <button
                            onClick={() => setSelectedPackingInspectionOrderId(order.orderId)}
                            className="px-3 py-2 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Packing Proof
                          </button>
                        )}
                        {order.packingVerified && !order.customerApprovedPacking && (
                          <button
                            onClick={() => approveCustomerPacking(order.orderId)}
                            className="px-3 py-2 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Packing
                          </button>
                        )}
                        {order.status !== 'Delivered' && order.status !== 'Completed' && (
                          <button
                            onClick={() => confirmOrderDelivery(order.orderId)}
                            className="px-3 py-2 rounded-xl tm-btn-primary text-xs cursor-pointer"
                          >
                            Confirm Delivery
                          </button>
                        )}
                        {!orderDispute && (
                          <button
                            onClick={() => setDisputeWatchId(order.orderId)}
                            className="px-3 py-2 rounded-xl bg-[#FEECEC] text-[#9E2A2B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Report Problem
                          </button>
                        )}
                      </div>
                    </div>

                    {orderDispute && (
                      <div className="p-3.5 rounded-xl bg-[#FEF5E7] border border-[#F5D6A7] text-xs space-y-1">
                        <div className="font-bold text-[#8A5300]">
                          Complaint {orderDispute.disputeId} · Status: {orderDispute.status}
                        </div>
                        <p className="text-[#4A554E]">{orderDispute.description}</p>
                        {orderDispute.resolution && (
                          <p className="font-semibold text-[#1B5E3A]">Final Admin Decision: {orderDispute.resolution}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Customer Passports, Certificates & Insurance Vault */}
          <div className="pt-4 space-y-3">
            <h3 className="font-display font-bold text-lg text-[#162C22]">My Digital Passports, Certificates & Asset Protection</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {passports.map((p) => {
                const cert = certificates.find((c) => c.watchId === p.watchId);
                const w = watches.find((item) => item.watchId === p.watchId);
                return (
                  <div key={p.passportId} className="tm-card p-4 space-y-2">
                    <div className="font-mono-code text-xs font-bold text-[#C2561A]">{p.passportId}</div>
                    <div className="font-bold text-sm text-[#162C22]">{p.brand} {p.model}</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedPassportId(p.passportId)}
                        className="px-3 py-1.5 rounded-xl tm-btn-forest text-xs cursor-pointer"
                      >
                        Digital Passport
                      </button>
                      {cert && (
                        <button
                          onClick={() => setSelectedCertificateId(cert.certificateId)}
                          className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs cursor-pointer"
                        >
                          Certificate
                        </button>
                      )}
                      {w && (
                        <button
                          onClick={() => openInsuranceQuote(w)}
                          className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs cursor-pointer"
                        >
                          Insurance Quote
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CART TAB */}
      {activeTab === 'cart' && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-extrabold text-[#162C22]">Shopping Cart</h2>
          {cartItems.length === 0 ? (
            <div className="tm-card p-8 text-center text-sm text-[#5C6660]">
              Your cart is empty. Browse verified products to add items.
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.watchId} className="tm-card p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <img src={item.images.front} alt={item.model} className="w-16 h-16 rounded-xl object-cover" />
                    <div>
                      <div className="font-bold text-sm text-[#162C22]">
                        {item.brand} {item.model}
                      </div>
                      <div className="text-xs text-[#5C6660]">${item.price.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCheckoutWatch(item)}
                      className="px-4 py-2 rounded-xl tm-btn-primary text-xs cursor-pointer"
                    >
                      Checkout
                    </button>
                    <button
                      onClick={() => removeFromCart(item.watchId)}
                      className="p-2 rounded-xl border border-[#E2D9C8] text-[#9E2A2B] hover:bg-[#FEECEC] cursor-pointer"
                      aria-label="Remove from cart"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ADDRESSES TAB */}
      {activeTab === 'addresses' && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-extrabold text-[#162C22]">Saved Delivery Addresses</h2>
            <button
              onClick={() => setShowAddAddress(!showAddAddress)}
              className="px-4 py-2 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Address
            </button>
          </div>

          {showAddAddress && (
            <form onSubmit={handleSaveAddress} className="tm-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Label (e.g. Home, Office)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
              <input
                type="text"
                placeholder="Postal Code"
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
              <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl tm-btn-primary text-xs cursor-pointer">
                Save Address
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customerAddresses.map((addr) => (
              <div key={addr.addressId} className="tm-card p-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C2561A] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-[#162C22]">
                      {addr.label}{' '}
                      {addr.isDefault && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-[10px]">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#4A554E] mt-1">
                      {addr.line1}, {addr.city} {addr.postalCode}, {addr.country}
                    </div>
                  </div>
                </div>
                {!addr.isDefault && (
                  <button
                    onClick={() => setDefaultAddress(addr.addressId)}
                    className="text-[11px] font-bold text-[#C2561A] hover:underline cursor-pointer"
                  >
                    Set Default
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
        </PortalSidebarLayout>
      )}

      {/* Preserved Modals & Comparison Dock */}
      {checkoutWatch && <CheckoutModal watch={checkoutWatch} onClose={() => setCheckoutWatch(null)} />}
      {disputeWatchId && <ReportProblemModal orderId={disputeWatchId} onClose={() => setDisputeWatchId(null)} />}
      <WatchComparisonDock
        selectedWatchIds={comparisonWatchIds}
        onRemoveWatch={removeCompareWatch}
        onClearAll={clearComparison}
        onOpenComparison={() => {
          setComparisonModalViewMode('matrix');
          setIsComparisonOpen(true);
        }}
        onOpenDiffReport={() => {
          setComparisonModalViewMode('diff');
          setIsComparisonOpen(true);
        }}
        onOpenCharts={() => {
          setComparisonModalViewMode('charts');
          setIsComparisonOpen(true);
        }}
      />
      {isComparisonOpen && (
        <WatchComparisonModal
          isOpen={isComparisonOpen}
          watchId1={comparisonWatchIds[0] || null}
          watchId2={comparisonWatchIds[1] || null}
          initialViewMode={comparisonModalViewMode}
          onClose={() => setIsComparisonOpen(false)}
          onBuyWatch={(w) => {
            setIsComparisonOpen(false);
            setCheckoutWatch(w);
          }}
        />
      )}
    </div>
  );
};
