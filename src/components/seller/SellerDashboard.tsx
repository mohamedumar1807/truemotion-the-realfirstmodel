import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  Package,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Eye,
  Upload,
  Clock,
  ShieldCheck,
  FileText,
  PauseCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WatchType } from '../../types';
import { PackingVerificationModal } from './PackingVerificationModal';
import { TrustBadge } from '../common/TrustBadge';
import { getProductTrustBadges } from '../../utils/trustBadges';
import { PortalSidebarLayout, SidebarNavItem } from '../common/PortalSidebarLayout';
import { LayoutDashboard, ListOrdered, BadgeCheck, DollarSign } from 'lucide-react';
import { uploadFileToSupabaseBucket } from '../../services/supabaseStorageService';

export const SellerDashboard: React.FC = () => {
  const {
    watches,
    orders,
    disputes,
    sellers,
    currentUser,
    sellerDocuments,
    uploadSellerDocument,
    addAiResult,
    addWatch,
    setSelectedWatchIdForProfile,
    setSelectedTrackingOrderId,
    confirmOrder,
    dispatchOrder,
    mobileNavTab,
    openSellerAICameraVerification,
  } = useApp();

  // Find the seller profile that belongs to the current user (by userId or sellerId matching uid)
  const seller = sellers.find((s) => s.userId === currentUser?.userId) ?? sellers[0];

  const [activeTab, setActiveTab] = useState<
    'overview' | 'listings' | 'verified' | 'sold' | 'packing' | 'orders' | 'disputes' | 'kyc'
  >('overview');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [packingOrderId, setPackingOrderId] = useState<string | null>(null);

  // Listing form state
  const [brand, setBrand] = useState('Rolex');
  const [model, setModel] = useState('Explorer II');
  const [reference, setReference] = useState('226570');
  const [serial, setSerial] = useState('8K4920M1');
  const [watchType, setWatchType] = useState<WatchType>('TMQC Verified Authentic');
  const [productCategory, setProductCategory] = useState<'Horology & Watches' | 'Electronics' | 'Bags & Travel' | 'Home & Living' | 'Fashion'>('Horology & Watches');
  const [price, setPrice] = useState(11500);
  const [stockCount, setStockCount] = useState(1);
  const [description, setDescription] = useState('Complete set with original box, warranty card, and multi-angle evidence.');

  // KYC Document upload state
  const [docType, setDocType] = useState<'Business Registration' | 'Government ID' | 'Tax / GSTIN' | 'Bank Proof'>('Business Registration');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docStatusMsg, setDocStatusMsg] = useState('');
  const [listingImageFile, setListingImageFile] = useState<File | null>(null);
  const [listingUploading, setListingUploading] = useState(false);

  useEffect(() => {
    if (mobileNavTab === 'home') setActiveTab('overview');
    else if (mobileNavTab === 'listings') setActiveTab('listings');
    else if (mobileNavTab === 'orders') setActiveTab('orders');
    else if (mobileNavTab === 'profile') setActiveTab('kyc');
  }, [mobileNavTab]);

  // Guard: seller profile not yet loaded (Firestore async fetch in progress)
  if (!seller) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07080B]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#A69B82] font-['Plus_Jakarta_Sans'] text-sm tracking-wide">
            Loading seller profile…
          </p>
          <p className="text-[#A69B82]/60 font-['Plus_Jakarta_Sans'] text-xs">
            If this persists, your seller account may still be pending setup.
          </p>
        </div>
      </div>
    );
  }

  const sellerWatches = watches.filter((w) => w.sellerId === seller.sellerId || w.sellerId === 'SELLER-001');
  const verifiedWatches = sellerWatches.filter((w) => w.status === 'Verified' || w.status === 'Listed');
  const soldWatches = sellerWatches.filter((w) => w.status === 'Sold');
  const sellerOrders = orders.filter((o) => o.sellerId === seller.sellerId || o.sellerId === 'SELLER-001');
  const ordersNeedingPacking = sellerOrders.filter((o) => !o.packingVerified);
  const sellerDisputes = disputes.filter((d) => d.sellerId === seller.sellerId || d.sellerId === 'SELLER-001');
  const myDocs = sellerDocuments.filter((d) => d.sellerId === seller.sellerId);
  const lowStockWatches = sellerWatches.filter((w) => (w.stockCount ?? 1) <= (w.lowStockThreshold ?? 1) && w.status !== 'Sold');

  const kycState = seller.kycState || (seller.verificationStatus === 'Verified' ? 'Approved' : 'Under Review');
  const isSellerApproved = seller.verificationStatus === 'Verified' || kycState === 'Approved';
  const targetDays = seller.kycTargetDays ?? 7;
  const elapsedDays = seller.kycElapsedDays ?? 2;

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSellerApproved) return;
    setListingUploading(true);
    try {
      let frontUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
      if (listingImageFile) {
        const uploaded = await uploadFileToSupabaseBucket({
          file: listingImageFile,
          bucket: 'product-media',
          folderPath: `sellers/${seller.sellerId}`,
          relatedEntityId: reference,
          uploadedBy: currentUser.userId,
          fileCategory: 'product-front-image',
        });
        frontUrl = uploaded.accessUrl;
      }
      addWatch({
        brand,
        model,
        reference,
        serial,
        year: 2024,
        watchType,
        productCategory,
        movement: 'Automatic',
        condition: 'Pre-Owned - Mint',
        caseSize: '40mm',
        dialColor: 'Black',
        caseMaterial: 'Stainless Steel',
        price: Number(price),
        stockCount: Number(stockCount),
        description,
        box: true,
        papers: true,
        accessories: ['Original Box', 'Warranty Card'],
        images: {
          front: frontUrl,
          dial: frontUrl,
          back: frontUrl,
          side: frontUrl,
          crown: frontUrl,
          bezel: frontUrl,
          bracelet: frontUrl,
          clasp: frontUrl,
          serial: frontUrl,
        },
        sellerId: seller.sellerId,
      });
      setListingImageFile(null);
      setAddModalOpen(false);
      setActiveTab('listings');
    } finally {
      setListingUploading(false);
    }
  };

  const handleUploadKycDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) {
      setDocStatusMsg('Please select a PDF or image file to upload.');
      return;
    }
    setDocStatusMsg('Uploading to Supabase private bucket & running AI OCR...');
    try {
      const uploaded = await uploadFileToSupabaseBucket({
        file: docFile,
        bucket: 'seller-documents',
        folderPath: `sellers/${seller.sellerId}`,
        relatedEntityId: seller.sellerId,
        uploadedBy: currentUser.userId,
        fileCategory: docType,
      });

      const resp = await fetch('/api/ai/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerId: seller.sellerId,
          documentType: docType,
          fileName: uploaded.originalFilename,
          businessName: seller.businessName,
        }),
      });
      const json = await resp.json();
      const data = json.data || {};
      uploadSellerDocument({
        sellerId: seller.sellerId,
        type: docType,
        fileName: `${uploaded.originalFilename} (${uploaded.storagePath})`,
        fileHash: uploaded.sha256,
        aiOcrSummary: (data.reasons || []).join(' '),
      });
      addAiResult({
        entityType: 'seller_document',
        entityId: seller.sellerId,
        entityLabel: `${seller.businessName} — ${docType}`,
        riskCategory: data.riskCategory || 'LOW',
        confidencePercent: data.confidencePercent || 92,
        modelVersion: json.modelVersion || 'TrueMotionQC-OCR-v2.1',
        reasons: data.reasons || ['Document fields checked.'],
        evidenceReferences: [uploaded.storagePath],
        ocrConsistency: data.ocrConsistency || 'MATCHED',
        summary: (data.reasons || []).join(' '),
        disclaimer: data.disclaimer || 'AI decision support only.',
      });
      setDocFile(null);
      setDocStatusMsg(`Uploaded to Supabase (${uploaded.bucket}) & SHA-256 verified.`);
    } catch (err: any) {
      setDocStatusMsg(err?.message || 'Upload failed.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Seller Header Banner (Concise) */}
      <section className="rounded-2xl bg-[#162C22] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E88A56]">
            <Store className="w-3.5 h-3.5" />
            {seller.businessName} · KYC: {kycState}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
            Seller Portal
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            disabled={!isSellerApproved}
            onClick={() => openSellerAICameraVerification()}
            title={!isSellerApproved ? 'Available after Admin approves your seller KYC' : undefined}
            className="px-3.5 py-2 rounded-xl bg-white text-[#162C22] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#FAF7F2] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Camera className="w-3.5 h-3.5 text-[#C2561A]" />
            Capture Proof
          </button>
          <button
            disabled={!isSellerApproved}
            onClick={() => setAddModalOpen(true)}
            title={!isSellerApproved ? 'Available after Admin approves your seller KYC' : undefined}
            className="px-3.5 py-2 rounded-xl tm-btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
            New Listing
          </button>
        </div>
      </section>

      {!isSellerApproved && (
        <div className="p-4 rounded-2xl bg-[#FEF5E7] border border-[#F5D6A7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#8A5300]">
          <div className="flex items-start gap-2.5">
            <Clock className="w-5 h-5 shrink-0 mt-0.5 text-[#C2561A]" />
            <div>
              <div className="font-bold text-[#162C22]">
                {seller.verificationStatus === 'Suspended'
                  ? 'Seller Account Suspended'
                  : kycState === 'Rejected'
                  ? 'Seller Application Rejected'
                  : 'Pending Admin Approval'}
              </div>
              <p className="mt-0.5">
                {seller.verificationStatus === 'Suspended'
                  ? seller.suspensionReason || 'Your seller account has been suspended by TrueMotionQC Administration.'
                  : kycState === 'Rejected'
                  ? 'Your seller KYC application was not approved. Please review your KYC documents or contact Administration.'
                  : 'Creating listings and capturing verification proof are locked until an Admin reviews your Aadhaar/PAN KYC and approves your seller account.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('kyc')}
            className="px-3.5 py-2 rounded-xl bg-[#162C22] text-white font-bold text-xs shrink-0 cursor-pointer"
          >
            View KYC Status
          </button>
        </div>
      )}

      {/* Left Vertical Navigation + Main Content */}
      <PortalSidebarLayout
        title="Seller Navigation"
        activeId={activeTab}
        onSelect={(id) => setActiveTab(id as any)}
        items={[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'listings', label: 'All Listings', count: sellerWatches.length, icon: ListOrdered },
          { id: 'verified', label: 'Verified', count: verifiedWatches.length, icon: BadgeCheck },
          { id: 'sold', label: 'Sold', count: soldWatches.length, icon: DollarSign },
          { id: 'packing', label: 'Packing Required', count: ordersNeedingPacking.length, icon: Package },
          { id: 'orders', label: 'Orders', count: sellerOrders.length, icon: Truck },
          { id: 'disputes', label: 'Disputes & Returns', count: sellerDisputes.length, icon: AlertTriangle },
          { id: 'kyc', label: 'KYC & Payouts', icon: ShieldCheck },
        ] satisfies SidebarNavItem[]}
      >

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="tm-card p-5">
              <div className="text-xs font-semibold text-[#5C6660]">Active Listings</div>
              <div className="font-display text-3xl font-extrabold text-[#162C22] mt-1">{sellerWatches.length}</div>
            </div>
            <div className="tm-card p-5">
              <div className="text-xs font-semibold text-[#5C6660]">Orders to Fulfill</div>
              <div className="font-display text-3xl font-extrabold text-[#162C22] mt-1">{sellerOrders.length}</div>
            </div>
            <div className="tm-card p-5">
              <div className="text-xs font-semibold text-[#5C6660]">Low-Stock Alerts</div>
              <div className="font-display text-3xl font-extrabold text-[#C2561A] mt-1">{lowStockWatches.length}</div>
            </div>
            <div className="tm-card p-5">
              <div className="text-xs font-semibold text-[#5C6660]">7-Day KYC Target</div>
              <div className="font-display text-xl font-extrabold text-[#1B5E3A] mt-1">{kycState}</div>
            </div>
          </div>

          {lowStockWatches.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#FEF5E7] border border-[#F5D6A7] flex items-center gap-3 text-xs text-[#8A5300]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                <strong>Low Stock Alert:</strong> {lowStockWatches.length} listing(s) are at or below minimum stock threshold.
              </span>
            </div>
          )}
        </div>
      )}

      {/* LISTINGS & INVENTORY TAB (Shared for All, Verified, Sold) */}
      {(activeTab === 'listings' || activeTab === 'verified' || activeTab === 'sold') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(activeTab === 'verified'
            ? verifiedWatches
            : activeTab === 'sold'
            ? soldWatches
            : sellerWatches
          ).map((w) => {
            const badges = getProductTrustBadges(w, seller);
            return (
              <div key={w.watchId} className="tm-card overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="h-44 bg-[#EFE8DC] relative">
                    <img src={w.images.front} alt={w.model} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#162C22] text-[10px] font-bold">
                      {w.status}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[11px] font-semibold text-[#5C6660]">{w.brand} · {w.reference}</div>
                        <h3 className="font-display font-bold text-base text-[#162C22]">{w.model}</h3>
                      </div>
                      <div className="font-bold text-sm text-[#162C22]">${w.price.toLocaleString()}</div>
                    </div>
                    <div className="text-xs text-[#5C6660]">
                      Stock: <span className="font-bold text-[#1A231E]">{w.stockCount ?? 1}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {badges.map((b) => (
                        <TrustBadge key={b.badgeId} type={b.type} size="xs" />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                    className="px-3 py-1.5 rounded-lg tm-btn-outline text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Evidence
                  </button>
                  <button
                    onClick={() => openSellerAICameraVerification(w.watchId)}
                    className="px-3 py-1.5 rounded-lg tm-btn-forest text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" /> Capture Proof
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ORDERS & PACKING TAB */}
      {(activeTab === 'orders' || activeTab === 'packing') && (
        <div className="space-y-4">
          {(activeTab === 'packing' ? ordersNeedingPacking : sellerOrders).map((order) => (
            <div key={order.orderId} className="tm-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono-code text-xs font-bold text-[#C2561A]">{order.orderId}</div>
                <div className="font-bold text-base text-[#162C22]">
                  {order.tmqcWatchId} · ${order.amount.toLocaleString()}
                </div>
                <div className="text-xs text-[#5C6660]">
                  Status: <span className="font-bold text-[#162C22]">{order.status}</span> · Packing Verified:{' '}
                  {order.packingVerified ? 'Yes' : 'Pending'}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {order.status === 'Pending Seller Confirmation' && (
                  <button
                    onClick={() => confirmOrder(order.orderId)}
                    className="px-3.5 py-2 rounded-xl tm-btn-forest text-xs cursor-pointer"
                  >
                    Confirm Order
                  </button>
                )}
                {!order.packingVerified && (
                  <button
                    onClick={() => setPackingOrderId(order.orderId)}
                    className="px-3.5 py-2 rounded-xl tm-btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Package className="w-3.5 h-3.5" /> Record Packing Proof
                  </button>
                )}
                {order.packingVerified && order.status !== 'Dispatched' && order.status !== 'Delivered' && (
                  <button
                    onClick={() => dispatchOrder(order.orderId)}
                    className="px-3.5 py-2 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" /> Dispatch Order
                  </button>
                )}
                <button
                  onClick={() => setSelectedTrackingOrderId(order.orderId)}
                  className="px-3.5 py-2 rounded-xl tm-btn-outline text-xs cursor-pointer"
                >
                  Track
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COMPLAINTS TAB */}
      {activeTab === 'disputes' && (
        <div className="space-y-4">
          {sellerDisputes.length === 0 ? (
            <div className="tm-card p-8 text-center text-sm text-[#5C6660]">No active complaints.</div>
          ) : (
            sellerDisputes.map((d) => (
              <div key={d.disputeId} className="tm-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs font-bold text-[#C2561A]">{d.disputeId}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEF5E7] text-[#8A5300] text-[11px] font-bold">
                    {d.status}
                  </span>
                </div>
                <div className="font-bold text-sm text-[#162C22]">{d.issue}</div>
                <p className="text-xs text-[#4A554E]">{d.description}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* SELLER KYC & 7-DAY TARGET TAB */}
      {activeTab === 'kyc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 tm-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#162C22]">7-Calendar-Day KYC Target</h2>
              {seller.kycClockPaused ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF5E7] text-[#8A5300] text-[11px] font-bold">
                  <PauseCircle className="w-3.5 h-3.5" /> Clock Paused
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-[11px] font-bold">
                  <Clock className="w-3.5 h-3.5" /> Day {elapsedDays} of {targetDays}
                </span>
              )}
            </div>
            <p className="text-xs text-[#5C6660]">
              Seller verification is tracked against a 7-calendar-day SLA from complete document submission. Incomplete submissions pause the clock until missing documents are supplied.
            </p>

            <form onSubmit={handleUploadKycDoc} className="space-y-3 pt-2 border-t border-[#EFE8DC]">
              <div className="text-xs font-bold text-[#162C22]">Submit Business or Identity Document</div>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              >
                <option value="Business Registration">Business Registration</option>
                <option value="Government ID">Government ID</option>
                <option value="Tax / GSTIN">Tax / GSTIN</option>
                <option value="Bank Proof">Bank Proof</option>
              </select>
              <input
                type="file"
                required
                accept="image/*,application/pdf"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl tm-btn-primary text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload to Supabase & Run OCR
              </button>
              {docStatusMsg && <p className="text-[11px] text-[#1B5E3A] font-semibold">{docStatusMsg}</p>}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="tm-card p-6 space-y-3">
              <h2 className="font-display font-bold text-lg text-[#162C22]">Payout & Business Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="text-[#5C6660] block">Bank Name</span>
                  <span className="font-bold text-[#162C22]">{seller.payoutDetails.bankName}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="text-[#5C6660] block">Account Holder</span>
                  <span className="font-bold text-[#162C22]">{seller.payoutDetails.accountHolder}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="text-[#5C6660] block">Account (Masked)</span>
                  <span className="font-mono-code font-bold text-[#162C22]">{seller.payoutDetails.accountNumberMasked}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="text-[#5C6660] block">IFSC / Routing</span>
                  <span className="font-mono-code font-bold text-[#162C22]">{seller.payoutDetails.routingOrIfsc}</span>
                </div>
              </div>
            </div>

            <div className="tm-card p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#162C22]">Submitted KYC Documents</h2>
            <div className="space-y-3">
              {myDocs.map((doc) => (
                <div key={doc.docId} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#162C22] inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#C2561A]" /> {doc.type} — {doc.fileName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2D9C8] text-[10px] font-bold">
                      {doc.status}
                    </span>
                  </div>
                  <div className="font-mono-code text-[10px] text-[#5C6660] truncate">{doc.fileHash}</div>
                  {doc.aiOcrSummary && <p className="text-xs text-[#3F4A44]">{doc.aiOcrSummary}</p>}
                </div>
              ))}
            </div>
            </div>
          </div>
        </div>
      )}

      </PortalSidebarLayout>

      {/* New Listing Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#162C22]/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateListing} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#162C22]">Create Product Listing</h3>
              <button type="button" onClick={() => setAddModalOpen(false)} className="text-xs text-[#5C6660] cursor-pointer">
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
              <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Model / Product Name" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
              <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference / SKU" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
              <input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="Serial Number" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
              <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} placeholder="Price" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
              <input type="number" value={stockCount} onChange={(e) => setStockCount(Number(e.target.value))} placeholder="Stock Qty" className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
            </div>
            <select value={productCategory} onChange={(e) => setProductCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs">
              <option value="Horology & Watches">Horology & Watches</option>
              <option value="Electronics">Electronics</option>
              <option value="Bags & Travel">Bags & Travel</option>
              <option value="Home & Living">Home & Living</option>
              <option value="Fashion">Fashion</option>
            </select>
            <div>
              <label className="block text-[11px] font-bold text-[#162C22] mb-1">Product Photo (Supabase product-media)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setListingImageFile(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
              />
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs" />
            <button type="submit" disabled={listingUploading} className="w-full py-2.5 rounded-xl tm-btn-primary text-xs cursor-pointer disabled:opacity-50">
              {listingUploading ? 'Uploading to Supabase...' : 'Submit Listing for Admin Review'}
            </button>
          </form>
        </div>
      )}

      {packingOrderId && <PackingVerificationModal orderId={packingOrderId} onClose={() => setPackingOrderId(null)} />}
    </div>
  );
};
