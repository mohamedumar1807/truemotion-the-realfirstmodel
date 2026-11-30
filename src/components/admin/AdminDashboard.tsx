import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Store,
  Scale,
  Sparkles,
  FileText,
  Clock,
  CheckCircle2,
  Eye,
  Award,
  UserPlus,
  Lock,
  Users,
  ShoppingBag,
  Truck,
  RotateCcw,
  QrCode,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminSubRole, TrustBadgeType } from '../../types';
import { DisputeForensicInspectionModal } from './DisputeForensicInspectionModal';
import { TrustBadge } from '../common/TrustBadge';
import { getProductTrustBadges } from '../../utils/trustBadges';
import { PortalSidebarLayout, SidebarNavItem } from '../common/PortalSidebarLayout';
import { LayoutDashboard } from 'lucide-react';

const ALL_BADGE_TYPES: TrustBadgeType[] = [
  'Seller Verified',
  'Listing Verified',
  'Evidence Matched',
  'Quality Inspected',
  'Authenticity Verified',
  'Under Review',
];

type AdminTab =
  | 'overview'
  | 'sellers'
  | 'customers'
  | 'products'
  | 'evidence'
  | 'orders'
  | 'returns'
  | 'complaints'
  | 'passports'
  | 'proofs'
  | 'ai'
  | 'audit';

export const AdminDashboard: React.FC = () => {
  const {
    watches,
    sellers,
    customers,
    customerRisks,
    orders,
    shipments,
    disputes,
    passports,
    certificates,
    proofRecords,
    auditLogs,
    users,
    sellerDocuments,
    aiResults,
    investigationCases,
    currentUser,
    setInspectionBayWatchId,
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedCertificateId,
    setSelectedProofRecordId,
    setPublicVerifyWatchId,
    setSelectedTrackingOrderId,
    setSelectedPackingInspectionOrderId,
    reviewSellerKyc,
    warnOrSuspendSeller,
    manageProductBadge,
    assignInvestigationCase,
    resolveDispute,
    updateReturnInspection,
    updateShipmentStatus,
    mobileNavTab,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminSubRole, setAdminSubRole] = useState<AdminSubRole>(currentUser.adminSubRole || 'Super Admin');
  const [forensicDisputeId, setForensicDisputeId] = useState<string | null>(null);
  const [badgeReason, setBadgeReason] = useState('Verified by Admin Inspection');
  const [selectedEvidenceWatchId, setSelectedEvidenceWatchId] = useState<string>(watches[0]?.watchId || '');

  useEffect(() => {
    if (mobileNavTab === 'verification') setActiveTab('products');
    else if (mobileNavTab === 'users') setActiveTab('customers');
    else if (mobileNavTab === 'disputes') setActiveTab('complaints');
    else if (mobileNavTab === 'profile') setActiveTab('audit');
    else if (mobileNavTab === 'dashboard' || mobileNavTab === 'home') setActiveTab('overview');
  }, [mobileNavTab]);

  const pendingProducts = watches.filter(
    (w) => w.status === 'Verification Requested' || w.status === 'Under Verification' || w.status === 'Additional Evidence Required'
  );
  const openDisputes = disputes.filter(
    (d) => d.status === 'Open' || d.status === 'Under Review' || d.status === 'Evidence Comparison'
  );
  const returnDisputes = disputes.filter((d) => d.returnInspectionRequired || d.returnInspectionStatus);
  const investigators = users.filter((u) => u.role === 'investigator');
  const activeEvidenceWatch = watches.find((w) => w.watchId === selectedEvidenceWatchId) || watches[0];

  return (
    <div className="space-y-6">
      {/* Admin Header (Concise) */}
      <section className="rounded-2xl bg-[#162C22] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#7AE5A6]">
            <Lock className="w-3.5 h-3.5" />
            MFA Verified · Final Authority
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
            Admin Console
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] uppercase tracking-wider text-[#B8C7BE] font-bold">Role:</label>
          <select
            value={adminSubRole}
            onChange={(e) => setAdminSubRole(e.target.value as AdminSubRole)}
            className="px-3 py-1.5 rounded-xl bg-white text-[#162C22] text-xs font-bold outline-none cursor-pointer"
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Verification Admin">Verification Admin</option>
            <option value="Complaint Admin">Complaint Admin</option>
            <option value="Finance Admin">Finance Admin</option>
          </select>
        </div>
      </section>

      {/* Left Vertical Navigation + Main Content */}
      <PortalSidebarLayout
        title="Admin Navigation"
        activeId={activeTab}
        onSelect={(id) => setActiveTab(id as AdminTab)}
        items={[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: 'Verification Queue', count: pendingProducts.length, icon: ShieldCheck },
          { id: 'evidence', label: 'Evidence Review', icon: Eye },
          { id: 'sellers', label: 'Sellers & KYC', count: sellers.length, icon: Store },
          { id: 'customers', label: 'Customers & Risk', count: customers.length, icon: Users },
          { id: 'orders', label: 'Orders & Shipments', count: orders.length, icon: ShoppingBag },
          { id: 'returns', label: 'Returns QC', count: returnDisputes.length, icon: RotateCcw },
          { id: 'complaints', label: 'Disputes', count: openDisputes.length, icon: Scale },
          { id: 'passports', label: 'Passports & Certs', count: passports.length, icon: QrCode },
          { id: 'proofs', label: 'Proof Records', count: proofRecords.length, icon: FileCheck },
          { id: 'ai', label: 'AI Results', count: aiResults.length, icon: Sparkles },
          { id: 'audit', label: 'Audit Log', count: auditLogs.length, icon: FileText },
        ] satisfies SidebarNavItem[]}
      >

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <button onClick={() => setActiveTab('products')} className="tm-card p-5 text-left cursor-pointer">
              <div className="text-xs font-semibold text-[#5C6660]">Pending Reviews</div>
              <div className="font-display text-3xl font-extrabold text-[#C2561A] mt-1">{pendingProducts.length}</div>
            </button>
            <button onClick={() => setActiveTab('orders')} className="tm-card p-5 text-left cursor-pointer">
              <div className="text-xs font-semibold text-[#5C6660]">Active Orders</div>
              <div className="font-display text-3xl font-extrabold text-[#162C22] mt-1">{orders.length}</div>
            </button>
            <button onClick={() => setActiveTab('complaints')} className="tm-card p-5 text-left cursor-pointer">
              <div className="text-xs font-semibold text-[#5C6660]">Open Disputes</div>
              <div className="font-display text-3xl font-extrabold text-[#9E2A2B] mt-1">{openDisputes.length}</div>
            </button>
            <button onClick={() => setActiveTab('returns')} className="tm-card p-5 text-left cursor-pointer">
              <div className="text-xs font-semibold text-[#5C6660]">Returns Awaiting QC</div>
              <div className="font-display text-3xl font-extrabold text-[#8A5300] mt-1">{returnDisputes.length}</div>
            </button>
            <button onClick={() => setActiveTab('customers')} className="tm-card p-5 text-left cursor-pointer">
              <div className="text-xs font-semibold text-[#5C6660]">Flagged Customers</div>
              <div className="font-display text-3xl font-extrabold text-[#1B5E3A] mt-1">
                {customerRisks.filter((c) => c.status === 'Customer Risk Review Required').length}
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="tm-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#162C22]">Pending Verification Queue</h2>
                <button onClick={() => setActiveTab('products')} className="text-xs font-bold text-[#C2561A] cursor-pointer">
                  View All →
                </button>
              </div>
              {pendingProducts.slice(0, 3).map((w) => (
                <div key={w.watchId} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-xs text-[#162C22]">{w.brand} {w.model}</div>
                    <div className="text-[11px] text-[#5C6660]">{w.tmqcWatchId} · {w.status}</div>
                  </div>
                  <button
                    onClick={() => setInspectionBayWatchId(w.watchId)}
                    className="px-3 py-1.5 rounded-lg tm-btn-primary text-xs cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>

            <div className="tm-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#162C22]">Open Disputes & Complaints</h2>
                <button onClick={() => setActiveTab('complaints')} className="text-xs font-bold text-[#C2561A] cursor-pointer">
                  View All →
                </button>
              </div>
              {disputes.slice(0, 3).map((d) => (
                <div key={d.disputeId} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-xs text-[#162C22]">{d.disputeId} · {d.issue}</div>
                    <div className="text-[11px] text-[#5C6660]">{d.customerName} · {d.status}</div>
                  </div>
                  <button
                    onClick={() => setForensicDisputeId(d.disputeId)}
                    className="px-3 py-1.5 rounded-lg tm-btn-forest text-xs cursor-pointer"
                  >
                    Forensics
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCT QUEUE & BADGE MANAGEMENT TAB */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="tm-card-warm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#162C22]">Badge Change Audit Reason:</span>
            <input
              type="text"
              value={badgeReason}
              onChange={(e) => setBadgeReason(e.target.value)}
              className="flex-1 max-w-md px-3 py-1.5 rounded-xl bg-white border border-[#D6CCB8] text-xs"
            />
          </div>

          {watches.map((w) => {
            const seller = sellers.find((s) => s.sellerId === w.sellerId);
            const badges = getProductTrustBadges(w, seller);
            return (
              <div key={w.watchId} className="tm-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={w.images.front} alt={w.model} className="w-16 h-16 rounded-xl object-cover" />
                    <div>
                      <div className="font-mono-code text-xs font-bold text-[#C2561A]">{w.tmqcWatchId}</div>
                      <h3 className="font-display font-bold text-base text-[#162C22]">
                        {w.brand} {w.model}
                      </h3>
                      <div className="text-xs text-[#5C6660]">
                        Status: <span className="font-bold text-[#162C22]">{w.status}</span> · Seller: {seller?.businessName}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setInspectionBayWatchId(w.watchId)}
                      className="px-3.5 py-2 rounded-xl tm-btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Open Inspection Bay
                    </button>
                    <button
                      onClick={() => setSelectedWatchIdForProfile(w.watchId)}
                      className="px-3.5 py-2 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Full Profile
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EFE8DC] space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6660] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#C2561A]" />
                    Active Product Badges
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {badges.map((b) => (
                      <TrustBadge key={b.badgeId} type={b.type} size="xs" />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ALL_BADGE_TYPES.map((bt) => {
                      const has = badges.some((b) => b.type === bt);
                      return (
                        <button
                          key={bt}
                          onClick={() => manageProductBadge(w.watchId, bt, has ? 'revoke' : 'grant', badgeReason)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition ${
                            has
                              ? 'bg-[#FEECEC] border-[#F5C2C2] text-[#9E2A2B]'
                              : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#162C22] hover:bg-[#E6F2EB]'
                          }`}
                        >
                          {has ? `Revoke ${bt}` : `+ Grant ${bt}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. EVIDENCE REVIEW TAB */}
      {activeTab === 'evidence' && activeEvidenceWatch && (
        <div className="tm-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[#162C22]">Multi-Angle Evidence Review</h2>
              <p className="text-xs text-[#5C6660]">Inspect submitted seller angles and launch the Admin Inspection Bay.</p>
            </div>
            <select
              value={activeEvidenceWatch.watchId}
              onChange={(e) => setSelectedEvidenceWatchId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs font-bold"
            >
              {watches.map((w) => (
                <option key={w.watchId} value={w.watchId}>
                  {w.tmqcWatchId} — {w.brand} {w.model}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Front / Dial', url: activeEvidenceWatch.images.front },
              { label: 'Caseback', url: activeEvidenceWatch.images.back },
              { label: 'Crown / Side', url: activeEvidenceWatch.images.crown },
              { label: 'Serial / Ref', url: activeEvidenceWatch.images.serial },
              { label: 'Bracelet', url: activeEvidenceWatch.images.bracelet },
              { label: 'Accessories', url: activeEvidenceWatch.images.accessories },
            ].map((item, idx) => (
              <div key={idx} className="rounded-xl overflow-hidden border border-[#E2D9C8] bg-[#FAF7F2]">
                {item.url ? (
                  <img src={item.url} alt={item.label} className="w-full h-28 object-cover" />
                ) : (
                  <div className="w-full h-28 flex items-center justify-center text-[11px] text-[#5C6660]">No Image</div>
                )}
                <div className="p-2 text-[11px] font-bold text-[#162C22] text-center">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setInspectionBayWatchId(activeEvidenceWatch.watchId)}
              className="px-4 py-2 rounded-xl tm-btn-primary text-xs cursor-pointer"
            >
              Open in Inspection Bay
            </button>
            <button
              onClick={() => setSelectedWatchIdForProfile(activeEvidenceWatch.watchId)}
              className="px-4 py-2 rounded-xl tm-btn-outline text-xs cursor-pointer"
            >
              Open Full Profile
            </button>
          </div>
        </div>
      )}

      {/* 4. SELLERS & KYC TAB */}
      {activeTab === 'sellers' && (
        <div className="space-y-4">
          {sellers.map((s) => {
            const docs = sellerDocuments.filter((d) => d.sellerId === s.sellerId);
            const kycState = s.kycState || (s.verificationStatus === 'Verified' ? 'Approved' : 'Under Review');
            return (
              <div key={s.sellerId} className="tm-card p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#C2561A]" />
                      <h3 className="font-display font-bold text-lg text-[#162C22]">{s.businessName}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-[10px] font-bold">
                        {kycState}
                      </span>
                      {s.verificationStatus === 'Suspended' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FEECEC] text-[#9E2A2B] text-[10px] font-bold">
                          Suspended
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#5C6660] mt-1">
                      Aadhaar: {s.aadhaarNumberMasked || 'N/A'} · PAN: {s.panNumber || 'N/A'} · GSTIN: {s.gstin || 'N/A'} · 7-Day SLA: Day {s.kycElapsedDays ?? 2}/{s.kycTargetDays ?? 7}{' '}
                      {s.kycClockPaused ? '(Clock Paused)' : ''} · Warnings: {s.warningCount ?? 0}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      disabled={kycState === 'Approved' && s.verificationStatus === 'Verified'}
                      onClick={() => reviewSellerKyc(s.sellerId, 'Approved', 'KYC documents verified by Admin.')}
                      className="px-3 py-1.5 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {kycState === 'Approved' && s.verificationStatus === 'Verified' ? 'Approved ✓' : 'Approve Seller'}
                    </button>
                    <button
                      onClick={() =>
                        reviewSellerKyc(s.sellerId, 'Additional Information Requested', 'Please upload clearer tax document.')
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#FEF5E7] text-[#8A5300] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" /> Request Info
                    </button>
                    <button
                      onClick={() => warnOrSuspendSeller(s.sellerId, 'warn', 'SLA / evidence quality warning issued by Admin.')}
                      className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs cursor-pointer"
                    >
                      Warn
                    </button>
                    {s.verificationStatus !== 'Suspended' ? (
                      <button
                        onClick={() => warnOrSuspendSeller(s.sellerId, 'suspend', 'Suspended pending compliance review.')}
                        className="px-3 py-1.5 rounded-xl bg-[#FEECEC] text-[#9E2A2B] text-xs font-bold cursor-pointer"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => warnOrSuspendSeller(s.sellerId, 'reinstate', 'Reinstated by Admin.')}
                        className="px-3 py-1.5 rounded-xl bg-[#E6F2EB] text-[#1B5E3A] text-xs font-bold cursor-pointer"
                      >
                        Reinstate
                      </button>
                    )}
                  </div>
                </div>

                {docs.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#EFE8DC]">
                    {docs.map((doc) => (
                      <div key={doc.docId} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs">
                        <div className="font-bold text-[#162C22]">{doc.type}: {doc.fileName}</div>
                        <div className="text-[11px] text-[#5C6660] mt-0.5">{doc.aiOcrSummary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 5. CUSTOMERS & RISK MONITORING TAB */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          {customers.map((c) => {
            const risk = customerRisks.find((r) => r.customerId === c.customerId);
            const flagged = c.riskStatus === 'Customer Risk Review Required';
            return (
              <div key={c.customerId} className="tm-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#C2561A]" />
                    <h3 className="font-display font-bold text-base text-[#162C22]">{c.name}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        flagged ? 'bg-[#FEECEC] text-[#9E2A2B]' : 'bg-[#E6F2EB] text-[#1B5E3A]'
                      }`}
                    >
                      {c.riskStatus}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E2D9C8] text-[10px] font-bold">
                      {c.verificationLevel}
                    </span>
                  </div>
                  <div className="text-xs text-[#5C6660]">
                    {c.email} · Orders: {c.totalOrders} · Spent: ${c.totalSpent.toLocaleString()} · Risk Score: {risk?.riskScore ?? 12}/100
                  </div>
                  {c.riskSignals.length > 0 && (
                    <div className="text-[11px] text-[#9E2A2B] flex items-center gap-1 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Signals: {c.riskSignals.join(' · ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. ORDERS & SHIPMENTS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => {
            const shipment = shipments.find((s) => s.orderId === order.orderId);
            return (
              <div key={order.orderId} className="tm-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="font-mono-code text-xs font-bold text-[#C2561A]">{order.orderId}</div>
                  <div className="font-bold text-sm text-[#162C22]">
                    {order.tmqcWatchId} · ${order.amount.toLocaleString()}
                  </div>
                  <div className="text-xs text-[#5C6660]">
                    Order: <span className="font-bold text-[#162C22]">{order.status}</span> · Shipment:{' '}
                    <span className="font-bold text-[#162C22]">{shipment?.status || 'Pending'}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedTrackingOrderId(order.orderId)}
                    className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" /> Track
                  </button>
                  {order.packingVerified && (
                    <button
                      onClick={() => setSelectedPackingInspectionOrderId(order.orderId)}
                      className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Packing Proof
                    </button>
                  )}
                  {shipment && shipment.status !== 'Delivered' && (
                    <button
                      onClick={() => updateShipmentStatus(shipment.shipmentId, 'Delivered', 'Destination Hub')}
                      className="px-3 py-1.5 rounded-xl tm-btn-forest text-xs cursor-pointer"
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. RETURNS QC BAY TAB */}
      {activeTab === 'returns' && (
        <div className="space-y-4">
          {returnDisputes.length === 0 ? (
            <div className="tm-card p-8 text-center text-sm text-[#5C6660]">No returns awaiting QC inspection.</div>
          ) : (
            returnDisputes.map((d) => (
              <div key={d.disputeId} className="tm-card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-code text-xs font-bold text-[#C2561A]">{d.disputeId} · Order {d.orderId}</div>
                    <div className="font-bold text-sm text-[#162C22]">{d.issue}</div>
                    <div className="text-xs text-[#5C6660]">
                      Return QC Status: <span className="font-bold text-[#162C22]">{d.returnInspectionStatus || 'Pending'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateReturnInspection(d.disputeId, 'MATCH CONFIRMED')}
                      className="px-3 py-1.5 rounded-xl bg-[#E6F2EB] text-[#1B5E3A] text-xs font-bold cursor-pointer"
                    >
                      Match Confirmed
                    </button>
                    <button
                      onClick={() => updateReturnInspection(d.disputeId, 'POTENTIAL RETURN MISMATCH')}
                      className="px-3 py-1.5 rounded-xl bg-[#FEECEC] text-[#9E2A2B] text-xs font-bold cursor-pointer"
                    >
                      Return Mismatch
                    </button>
                    <button
                      onClick={() => updateReturnInspection(d.disputeId, 'ADDITIONAL INSPECTION REQUIRED')}
                      className="px-3 py-1.5 rounded-xl bg-[#FEF5E7] text-[#8A5300] text-xs font-bold cursor-pointer"
                    >
                      Additional Inspection
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 8. DISPUTES & INVESTIGATIONS TAB */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          {disputes.map((d) => {
            const invCase = investigationCases.find((c) => c.disputeId === d.disputeId);
            return (
              <div key={d.disputeId} className="tm-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-code text-xs font-bold text-[#C2561A]">{d.disputeId}</div>
                    <h3 className="font-display font-bold text-base text-[#162C22]">{d.issue}</h3>
                    <div className="text-xs text-[#5C6660]">
                      Customer: {d.customerName} · Order: {d.orderId} · Status:{' '}
                      <span className="font-bold text-[#162C22]">{d.status}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setForensicDisputeId(d.disputeId)}
                      className="px-3.5 py-2 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Scale className="w-3.5 h-3.5" /> Forensic Comparison
                    </button>
                    {!invCase && investigators[0] && (
                      <button
                        onClick={() => assignInvestigationCase(d.disputeId, investigators[0].userId, 'High')}
                        className="px-3.5 py-2 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Assign Investigator
                      </button>
                    )}
                    <button
                      onClick={() => resolveDispute(d.disputeId, 'Full Refund Approved', 'Admin final decision after evidence review.')}
                      className="px-3.5 py-2 rounded-xl tm-btn-primary text-xs cursor-pointer"
                    >
                      Final: Refund
                    </button>
                    <button
                      onClick={() => resolveDispute(d.disputeId, 'Replacement Approved', 'Admin final decision: replacement authorized.')}
                      className="px-3.5 py-2 rounded-xl bg-[#E6F2EB] text-[#1B5E3A] text-xs font-bold cursor-pointer"
                    >
                      Final: Replace
                    </button>
                  </div>
                </div>

                {invCase && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs space-y-1">
                    <div className="font-bold text-[#162C22]">
                      Assigned Investigation {invCase.caseId} · {invCase.assignedInvestigatorName} · Status: {invCase.status}
                    </div>
                    {invCase.recommendedOutcome && (
                      <div className="text-[#1B5E3A] font-semibold">
                        Investigator Recommendation: {invCase.recommendedOutcome} — {invCase.recommendationRationale}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 9. PASSPORTS & CERTIFICATES TAB */}
      {activeTab === 'passports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {passports.map((p) => {
            const cert = certificates.find((c) => c.watchId === p.watchId);
            return (
              <div key={p.passportId} className="tm-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs font-bold text-[#C2561A]">{p.passportId}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-[10px] font-bold">
                    {p.verificationStatus}
                  </span>
                </div>
                <div className="font-display font-bold text-base text-[#162C22]">
                  {p.brand} {p.model} ({p.reference})
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedPassportId(p.passportId)}
                    className="px-3 py-1.5 rounded-xl tm-btn-forest text-xs cursor-pointer"
                  >
                    View Digital Passport
                  </button>
                  {cert && (
                    <button
                      onClick={() => setSelectedCertificateId(cert.certificateId)}
                      className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs cursor-pointer"
                    >
                      View Certificate
                    </button>
                  )}
                  <button
                    onClick={() => setPublicVerifyWatchId(p.tmqcWatchId)}
                    className="px-3 py-1.5 rounded-xl tm-btn-outline text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Public QR
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 10. PROOF RECORDS TAB */}
      {activeTab === 'proofs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {proofRecords.map((pr) => (
            <div key={pr.proofId} className="tm-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-bold text-[#C2561A]">{pr.proofId}</span>
                <span className="text-[11px] font-semibold text-[#1B5E3A]">Tamper Seal: {pr.tamperSealId}</span>
              </div>
              <div className="font-bold text-sm text-[#162C22]">
                {pr.tmqcWatchId} · {pr.grossWeight}
              </div>
              <button
                onClick={() => setSelectedProofRecordId(pr.proofId)}
                className="px-3 py-1.5 rounded-xl tm-btn-forest text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5" /> Inspect Proof Record
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 11. EMBEDDED AI RESULTS TAB */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#E6F2EB] border border-[#B8DEC7] text-xs text-[#1B5E3A]">
            <strong>Decision Support Only:</strong> Shared with the AI Intelligence Portal. HIGH risk never implies seller guilt; LOW risk never guarantees authenticity.
          </div>
          {aiResults.map((res) => (
            <div key={res.resultId} className="tm-card p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm text-[#162C22] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C2561A]" />
                  {res.entityLabel}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    res.riskCategory === 'LOW'
                      ? 'bg-[#E6F2EB] text-[#1B5E3A]'
                      : res.riskCategory === 'HIGH'
                      ? 'bg-[#FEECEC] text-[#9E2A2B]'
                      : 'bg-[#FEF5E7] text-[#8A5300]'
                  }`}
                >
                  {res.riskCategory} RISK · {res.confidencePercent}%
                </span>
              </div>
              <p className="text-xs text-[#4A554E]">{res.summary}</p>
              <div className="text-[11px] text-[#5C6660] font-mono-code">Model: {res.modelVersion}</div>
            </div>
          ))}
        </div>
      )}

      {/* 12. AUDIT LOG TAB */}
      {activeTab === 'audit' && (
        <div className="tm-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] border-b border-[#E2D9C8] text-[#5C6660] uppercase">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Entity</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DC]">
                {auditLogs.map((log) => (
                  <tr key={log.logId} className="hover:bg-[#FAF7F2]">
                    <td className="p-3 font-mono-code text-[11px] whitespace-nowrap">{log.timestamp.slice(0, 19).replace('T', ' ')}</td>
                    <td className="p-3 font-semibold">{log.userName} ({log.userRole})</td>
                    <td className="p-3 font-mono-code font-bold text-[#C2561A]">{log.action}</td>
                    <td className="p-3">{log.entityType} #{log.entityId}</td>
                    <td className="p-3 text-[#4A554E]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      </PortalSidebarLayout>

      {forensicDisputeId && (
        <DisputeForensicInspectionModal disputeId={forensicDisputeId} onClose={() => setForensicDisputeId(null)} />
      )}
    </div>
  );
};
