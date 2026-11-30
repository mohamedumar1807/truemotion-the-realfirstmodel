import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  Radio,
  Lock,
  Camera,
  AlertTriangle,
  Play,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Eye,
  Key,
  Crown,
} from 'lucide-react';

export const LiveOrderTrackerModal: React.FC = () => {
  const {
    selectedTrackingOrderId,
    setSelectedTrackingOrderId,
    orders,
    shipments,
    watches,
    confirmOrder,
    dispatchOrder,
    approveCustomerPacking,
    confirmOrderDelivery,
    updateShipmentStatus,
    setSelectedPackingInspectionOrderId,
    currentUser,
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinVerifiedMessage, setPinVerifiedMessage] = useState<string | null>(null);

  if (!selectedTrackingOrderId) return null;

  const order = orders.find((o) => o.orderId === selectedTrackingOrderId);
  if (!order) return null;

  const watch = watches.find((w) => w.watchId === order.watchId);
  const shipment = shipments.find((s) => s.orderId === order.orderId);

  const courierAgent = shipment?.courierAgent || {
    agentName: 'Officer Victor Sterling',
    badgeId: 'TMQC-SEC-8821',
    phone: '+1 (800) 555-8392 ext. 4',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    securityClearance: 'Level 4 High-Value Armored Escort',
    armoredVehicleId: 'Armored Unit #NY-409',
    vehicleModel: 'Mercedes-Benz Sprinter Armored Van (Level B6 Ballistic Glass)',
    currentGpsLocation: 'Armored Convoy Route Sector 4 (In Transit to Destination)',
    distanceRemaining: '1.4 miles away (ETA 12 mins)',
    tamperSealPin: order.tamperSealPin || 'TMQC-8849',
    emergencyDispatchNumber: '+1 (888) 998-TMQC',
  };

  const currentShipmentStatus = shipment?.status || (order.shipmentStatus as string) || 'Ready for Pickup';
  const isDelivered = currentShipmentStatus === 'Delivered' || order.deliveryStatus === 'Delivered';
  const isDispatched = currentShipmentStatus === 'In Transit' || currentShipmentStatus === 'Out for Delivery' || isDelivered;
  const isOutForDelivery = currentShipmentStatus === 'Out for Delivery' || isDelivered;

  const steps = [
    {
      id: 1,
      title: 'Order Placed & Escrow Locked',
      desc: `$${order.amount.toLocaleString()} locked into platform escrow shield`,
      completed: true,
      current: false,
    },
    {
      id: 2,
      title: 'Order Confirmed by Seller',
      desc: order.isConfirmed ? `Confirmed by ${order.confirmedBy || 'Seller'}` : 'Pending seller acceptance',
      completed: !!order.isConfirmed,
      current: !order.isConfirmed,
    },
    {
      id: 3,
      title: '6-Stage Tamper-Proof Packing',
      desc: order.packingVerified ? 'Video recorded & tamper seal applied' : 'Awaiting video inspection recording',
      completed: !!order.packingVerified,
      current: !!order.isConfirmed && !order.packingVerified,
    },
    {
      id: 4,
      title: 'Customer Packaging Approval',
      desc: order.packingApprovedByCustomer ? 'Buyer verified & approved packaging' : 'Video sent to buyer for verification',
      completed: !!order.packingApprovedByCustomer,
      current: !!order.packingVerified && !order.packingApprovedByCustomer,
    },
    {
      id: 5,
      title: 'Armored Courier Dispatched',
      desc: isDispatched ? `Handed over to ${courierAgent.agentName}` : 'Awaiting armored unit dispatch',
      completed: isDispatched,
      current: !!order.packingApprovedByCustomer && !isDispatched,
    },
    {
      id: 6,
      title: 'In Secure Transit',
      desc: isDispatched ? 'Dual-custody armored transport with GPS telemetry' : 'Vault departure pending',
      completed: isDispatched,
      current: isDispatched && !isOutForDelivery,
    },
    {
      id: 7,
      title: 'Out for Secure Delivery',
      desc: isOutForDelivery ? `Courier unit approaching delivery address` : 'En route to local distribution vault',
      completed: isOutForDelivery,
      current: currentShipmentStatus === 'Out for Delivery',
    },
    {
      id: 8,
      title: 'Delivered & Handshake Verified',
      desc: isDelivered ? 'Tamper seal verified, 48hr inspection window open' : 'Requires security PIN handover',
      completed: isDelivered,
      current: false,
    },
  ];

  const handleAdvanceSimulation = () => {
    if (!order.isConfirmed) {
      confirmOrder(order.orderId);
    } else if (!order.packingVerified) {
      approveCustomerPacking(order.orderId);
      dispatchOrder(order.orderId);
    } else if (!order.packingApprovedByCustomer) {
      approveCustomerPacking(order.orderId);
    } else if (!isDispatched) {
      dispatchOrder(order.orderId);
    } else if (currentShipmentStatus === 'In Transit') {
      if (shipment) {
        updateShipmentStatus(shipment.shipmentId, 'Out for Delivery', 'Local Metro Armored Station');
      }
    } else if (currentShipmentStatus === 'Out for Delivery') {
      confirmOrderDelivery(order.orderId, courierAgent.tamperSealPin);
    }
  };

  const handleVerifyDeliveryPin = () => {
    if (pinInput.trim().toUpperCase() === courierAgent.tamperSealPin.toUpperCase()) {
      confirmOrderDelivery(order.orderId, courierAgent.tamperSealPin);
      setPinVerifiedMessage('Security PIN Accepted! Armored delivery successfully signed over.');
    } else {
      setPinVerifiedMessage('Invalid Security PIN. Please verify code with the armored courier agent.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/35 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_30px_rgba(212,175,55,0.15)] overflow-hidden my-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D4AF37]/25 bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              <Truck className="w-5 h-5 text-[#E6CA65]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-code text-xs text-gold-gradient font-bold">
                  {order.orderId}
                </span>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono-code font-bold uppercase tracking-wider bg-[#1A1608] text-[#E6CA65] border border-[#D4AF37]/50">
                  DEMO TRACKING — PROTOTYPE
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase tracking-widest bg-[#1A160C] text-[#D4AF37] border border-[#D4AF37]/35">
                  {currentShipmentStatus}
                </span>
                {order.isConfirmed && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase tracking-wider bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Confirmed
                  </span>
                )}
              </div>
              <h2 className="text-base font-serif text-white font-medium mt-0.5">
                {watch ? `${watch.brand} ${watch.model}` : 'Secure Timepiece Transit Corridor'}
              </h2>
            </div>
          </div>

          <button
            onClick={() => setSelectedTrackingOrderId(null)}
            className="p-1.5 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1D2C] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* Main Delivery Specialist Card */}
          <div className="rounded-2xl bg-royal-card border border-[#D4AF37]/30 p-5 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              {/* Delivery Person Info */}
              <div className="flex items-start gap-4">
                <div className="relative">
                  <img
                    src={courierAgent.avatarUrl}
                    alt={courierAgent.agentName}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-[#D4AF37]/60 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-black flex items-center justify-center">
                    <ShieldCheck className="w-3 h-3 text-black" />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C887B] font-mono-code font-semibold">
                      Armored Escort Specialist
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/40 text-[10px] font-bold font-mono-code">
                      {courierAgent.badgeId}
                    </span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white tracking-wide">
                    {courierAgent.agentName}
                  </h3>
                  <p className="text-xs text-[#D8D4CA] flex items-center gap-1.5 font-light">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{courierAgent.securityClearance}</span>
                  </p>
                  <p className="text-[11px] text-[#8C887B] flex items-center gap-1.5 font-mono-code">
                    <Truck className="w-3 h-3 text-[#D4AF37]" />
                    <span>{courierAgent.vehicleModel} ({courierAgent.armoredVehicleId})</span>
                  </p>
                </div>
              </div>

              {/* Courier Contact & Tamper Handshake PIN */}
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3">
                {/* Security Seal Handshake PIN Box */}
                <div className="px-4 py-3 rounded-xl bg-[#090A10] border border-[#D4AF37]/40 flex flex-col justify-center min-w-[190px] shadow-inner">
                  <span className="text-[10px] uppercase font-mono-code tracking-[0.2em] text-gold-gradient font-bold flex items-center gap-1">
                    <Key className="w-3 h-3 text-[#D4AF37]" /> Handshake PIN
                  </span>
                  <div className="text-xl font-bold font-mono-code text-white mt-0.5 tracking-widest text-gold-gradient">
                    {courierAgent.tamperSealPin}
                  </div>
                  <span className="text-[10px] text-[#7A7463] mt-0.5">
                    Present to armored specialist
                  </span>
                </div>

                {/* Direct Encrypted Phone Button */}
                <div className="flex flex-col justify-center gap-1.5">
                  <a
                    href={`tel:${courierAgent.phone}`}
                    className="px-4 py-2.5 rounded-xl bg-[#141724] hover:bg-[#1E2336] border border-[#D4AF37]/35 text-[#E6CA65] text-xs font-semibold flex items-center gap-2 transition shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Contact Officer</span>
                  </a>
                  <span className="text-[10px] text-[#7A7463] text-center font-mono-code">
                    Direct Line: {courierAgent.emergencyDispatchNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* Live GPS Checkpoint Bar */}
            <div className="mt-5 pt-4 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs relative z-10">
              <div className="flex items-center gap-2.5 text-[#D8D4CA]">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-white font-luxury tracking-wide">Live Convoy Telemetry:</span>
                <span className="text-[#A69B82] font-light">{courierAgent.currentGpsLocation}</span>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto font-mono-code text-xs text-gold-gradient font-bold">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{courierAgent.distanceRemaining || 'Estimated 18 minutes'}</span>
              </div>
            </div>
          </div>

          {/* Action Row for Order States: Confirm Order / Dispatch / Inspect Packing Video */}
          <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1C170E] border border-[#D4AF37]/40 flex items-center justify-center text-[#E6CA65]">
                <Camera className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white font-luxury tracking-wide">
                  6-Stage Tamper-Evident Packing Verification
                </h4>
                <p className="text-[11px] text-[#8C887B] font-light">
                  {order.packingVerified
                    ? 'Recorded under forensic inspection cameras before vault dispatch.'
                    : 'Awaiting seller inspection video recording.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedPackingInspectionOrderId(order.orderId)}
                className="px-4 py-2 rounded-xl bg-[#141724] hover:bg-[#1E2336] text-white text-xs font-medium border border-[#D4AF37]/30 flex items-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Watch Packing Proof</span>
              </button>

              {!order.isConfirmed && (
                <button
                  onClick={() => confirmOrder(order.orderId)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm Order</span>
                </button>
              )}

              {order.packingVerified && !order.packingApprovedByCustomer && (
                <button
                  onClick={() => approveCustomerPacking(order.orderId)}
                  className="px-4 py-2 rounded-xl btn-royal-gold text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve Packaging</span>
                </button>
              )}

              {!isDispatched && (
                <button
                  onClick={() => dispatchOrder(order.orderId)}
                  className="px-4 py-2 rounded-xl btn-royal-gold text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Dispatch Armored Transit</span>
                </button>
              )}
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-mono-code font-bold">
                Armored Chain of Custody Milestones
              </h4>
              <button
                onClick={handleAdvanceSimulation}
                className="px-3 py-1 rounded-full bg-[#141724] hover:bg-[#1E2336] text-gold-gradient border border-[#D4AF37]/35 text-[11px] font-mono-code flex items-center gap-1.5 transition cursor-pointer"
                title="Advance order lifecycle for demo"
              >
                <RefreshCw className="w-3 h-3 text-[#D4AF37]" />
                <span>Simulate Next Step</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    step.completed
                      ? 'bg-emerald-950/25 border-emerald-700/40 text-white'
                      : step.current
                      ? 'bg-gradient-to-br from-[#1C170E] to-[#0A0B10] border-[#D4AF37]/60 text-white shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                      : 'bg-[#0B0D15] border-[#D4AF37]/15 text-[#7A7463]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider">
                      Step 0{step.id}
                    </span>
                    {step.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : step.current ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] animate-ping" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-[#555555]" />
                    )}
                  </div>
                  <div className="text-xs font-semibold line-clamp-1 font-luxury tracking-wide">{step.title}</div>
                  <div className="text-[10px] text-[#8C887B] mt-1 line-clamp-2 font-light">
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tamper Seal Verification & Customer Delivery Handshake */}
          {!isDelivered ? (
            <div className="p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 font-luxury tracking-wide">
                    <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Customer Delivery Acceptance & Security PIN Verification</span>
                  </h4>
                  <p className="text-[11px] text-[#8C887B] mt-0.5 font-light">
                    When the armored specialist hands over the sealed vault box, enter the security PIN to verify custody and unlock your 48-Hour Inspection Shield.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 max-w-md">
                <input
                  type="text"
                  placeholder="Enter Handshake PIN (e.g. TMQC-8849)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="flex-1 bg-[#090A10] border border-[#D4AF37]/30 rounded-xl px-3.5 py-2 text-xs font-mono-code text-white focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  onClick={handleVerifyDeliveryPin}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow whitespace-nowrap cursor-pointer"
                >
                  Verify & Confirm Delivery
                </button>
              </div>

              {pinVerifiedMessage && (
                <p
                  className={`text-xs font-mono-code ${
                    pinVerifiedMessage.includes('Accepted') ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {pinVerifiedMessage}
                </p>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-800/40 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white font-luxury tracking-wide">
                  Timepiece Delivered & Tamper Seal Verified
                </h4>
                <p className="text-[11px] text-emerald-200/80 font-light">
                  Signed over by Officer {courierAgent.agentName}. 48-Hour Platform Escrow Inspection Shield is actively protecting your transaction.
                </p>
              </div>
            </div>
          )}

          {/* Historical Transit Scans Log */}
          {shipment && shipment.history && shipment.history.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-mono-code font-bold">
                GPS Checkpoints & Transit Scans ({shipment.history.length})
              </h4>
              <div className="divide-y divide-[#D4AF37]/15 rounded-2xl bg-royal-card border border-[#D4AF37]/25 overflow-hidden text-xs">
                {shipment.history.map((h, idx) => (
                  <div key={idx} className="p-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8D28A] mt-1.5 shadow-[0_0_8px_rgba(212,175,55,0.4)]" />
                      <div>
                        <div className="font-semibold text-white tracking-wide">{h.status}</div>
                        <div className="text-[#8C887B] text-[11px] flex items-center gap-1 mt-0.5 font-light">
                          <MapPin className="w-3 h-3 text-[#D4AF37]" />
                          <span>{h.location}</span>
                        </div>
                        {h.notes && (
                          <div className="text-[11px] text-[#A69B82] mt-1 bg-[#090A10] px-2.5 py-1 rounded-lg border border-[#D4AF37]/20 font-mono-code">
                            {h.notes}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="font-mono-code text-[10px] text-[#7A7463] whitespace-nowrap">
                      {new Date(h.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#D4AF37]/20 bg-[#0A0B10] flex items-center justify-between">
          <div className="text-xs text-[#8C887B] flex items-center gap-2 font-mono-code">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Ferrari Group Armored Logistics • Sovereign Dual-Key Custody</span>
          </div>
          <button
            onClick={() => setSelectedTrackingOrderId(null)}
            className="px-4 py-2 rounded-xl bg-[#141724] hover:bg-[#1E2336] text-white text-xs font-semibold border border-[#D4AF37]/30 transition"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
