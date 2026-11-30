import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Watch as WatchIcon,
  ShoppingBag,
  Truck,
  AlertTriangle,
  FileCheck,
  ChevronRight,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const GlobalSearchModal: React.FC = () => {
  const {
    searchModalOpen,
    setSearchModalOpen,
    watches,
    orders,
    shipments,
    disputes,
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
  } = useApp();

  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) {
      return {
        watches: watches.slice(0, 4),
        orders: orders.slice(0, 2),
        shipments: shipments.slice(0, 2),
        disputes: disputes.slice(0, 2),
      };
    }

    const matchedWatches = watches.filter(
      (w) =>
        w.tmqcWatchId.toLowerCase().includes(trimmed) ||
        w.brand.toLowerCase().includes(trimmed) ||
        w.model.toLowerCase().includes(trimmed) ||
        w.reference.toLowerCase().includes(trimmed) ||
        w.serial.toLowerCase().includes(trimmed) ||
        w.watchType.toLowerCase().includes(trimmed)
    );

    const matchedOrders = orders.filter(
      (o) =>
        o.orderId.toLowerCase().includes(trimmed) ||
        o.tmqcWatchId.toLowerCase().includes(trimmed) ||
        o.shippingAddress.fullName.toLowerCase().includes(trimmed)
    );

    const matchedShipments = shipments.filter(
      (s) =>
        s.shipmentId.toLowerCase().includes(trimmed) ||
        s.trackingNumber.toLowerCase().includes(trimmed) ||
        s.transportId.toLowerCase().includes(trimmed) ||
        s.tmqcWatchId.toLowerCase().includes(trimmed)
    );

    const matchedDisputes = disputes.filter(
      (d) =>
        d.disputeId.toLowerCase().includes(trimmed) ||
        d.tmqcWatchId.toLowerCase().includes(trimmed) ||
        d.customerName.toLowerCase().includes(trimmed) ||
        d.issue.toLowerCase().includes(trimmed)
    );

    return {
      watches: matchedWatches,
      orders: matchedOrders,
      shipments: matchedShipments,
      disputes: matchedDisputes,
    };
  }, [trimmed, watches, orders, shipments, disputes]);

  if (!searchModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-[#0d0d0d] border border-[#222222] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#222222] gap-3 bg-[#050505]">
          <Search className="w-5 h-5 text-[#C5A059] shrink-0" />
          <input
            type="text"
            placeholder="Search TMQC Watch ID, Brand, Reference, Serial, Order, Tracking, Dispute..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-[#555555] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-[#888888] hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setSearchModalOpen(false)}
            className="p-1 rounded-lg text-[#888888] hover:text-white hover:bg-[#141414] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 bg-[#080808] border-b border-[#222222] flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[#666666] text-[11px]">Quick Try:</span>
          <button
            onClick={() => setQuery('TMQC-W-2026-00184')}
            className="px-2.5 py-1 rounded bg-[#141414] hover:bg-[#1e1e1e] border border-[#222222] text-[#C5A059] font-mono-code text-[11px]"
          >
            TMQC-W-2026-00184 (Submariner)
          </button>
          <button
            onClick={() => setQuery('Speedmaster')}
            className="px-2.5 py-1 rounded bg-[#141414] hover:bg-[#1e1e1e] border border-[#222222] text-[#cccccc] text-[11px]"
          >
            Speedmaster
          </button>
          <button
            onClick={() => setQuery('TMQC-D-2026-00031')}
            className="px-2.5 py-1 rounded bg-[#141414] hover:bg-[#1e1e1e] border border-[#222222] text-[#f87171] font-mono-code text-[11px]"
          >
            Dispute TMQC-D-00031
          </button>
        </div>

        {/* Search Results Area */}
        <div className="overflow-y-auto p-4 space-y-6">
          {/* Section: Watches */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code mb-2">
              <span className="flex items-center gap-1.5">
                <WatchIcon className="w-3.5 h-3.5 text-[#C5A059]" /> Watches ({results.watches.length})
              </span>
            </div>
            {results.watches.length === 0 ? (
              <p className="text-xs text-[#666666] italic py-2">No watches match "{query}"</p>
            ) : (
              <div className="space-y-2">
                {results.watches.map((w) => (
                  <div
                    key={w.watchId}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#080808] hover:bg-[#121212] border border-[#222222] transition group"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={w.images.front}
                        alt={w.model}
                        className="w-12 h-12 rounded-lg object-cover border border-[#222222]"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono-code text-[#C5A059] font-semibold">
                            {w.tmqcWatchId}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-mono-code font-semibold uppercase ${
                              w.status === 'Verified' || w.status === 'Listed'
                                ? 'bg-[#141414] text-[#C5A059] border border-[#C5A059]/30'
                                : w.status === 'Sold'
                                ? 'bg-[#141414] text-[#888888] border border-[#333333]'
                                : 'bg-[#141414] text-[#cccccc] border border-[#222222]'
                            }`}
                          >
                            {w.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-serif italic text-white">
                          {w.brand} {w.model}
                        </h4>
                        <p className="text-xs text-[#888888]">
                          Ref: {w.reference} • Serial: {w.serialMasked} • ${w.price.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedWatchIdForProfile(w.watchId);
                          setSearchModalOpen(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#141414] hover:bg-[#C5A059] text-[#C5A059] hover:text-black border border-[#C5A059]/30 text-xs font-medium transition flex items-center gap-1"
                      >
                        <span>Master Journey</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Orders */}
          {results.orders.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code mb-2">
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" /> Orders ({results.orders.length})
                </span>
              </div>
              <div className="space-y-2">
                {results.orders.map((o) => (
                  <div
                    key={o.orderId}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#080808] border border-[#222222] text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[#C5A059] font-semibold">{o.orderId}</span>
                        <span className="text-[#888888]">for {o.tmqcWatchId}</span>
                      </div>
                      <p className="text-[#cccccc] font-medium mt-0.5">
                        Amount: ${o.amount.toLocaleString()} • Buyer: {o.shippingAddress.fullName}
                      </p>
                      <p className="text-[11px] text-[#666666]">Status: {o.paymentStatus} • {o.shipmentStatus}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedWatchIdForProfile(o.watchId);
                        setSearchModalOpen(false);
                      }}
                      className="px-2.5 py-1 text-[#cccccc] hover:text-white bg-[#141414] border border-[#222222] rounded-lg hover:bg-[#1e1e1e] transition"
                    >
                      View in Journey
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Disputes */}
          {results.disputes.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code mb-2">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#f87171]" /> Disputes ({results.disputes.length})
                </span>
              </div>
              <div className="space-y-2">
                {results.disputes.map((d) => (
                  <div
                    key={d.disputeId}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#140a0a] border border-[#441a1a] text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[#f87171] font-semibold">{d.disputeId}</span>
                        <span className="text-[#888888]">Watch {d.tmqcWatchId}</span>
                      </div>
                      <p className="text-[#fca5a5] font-medium mt-0.5">{d.issue}</p>
                      <p className="text-[11px] text-[#888888]">Customer: {d.customerName} • State: {d.status}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedWatchIdForProfile(d.watchId);
                        setSearchModalOpen(false);
                      }}
                      className="px-2.5 py-1 text-[#fca5a5] hover:text-white bg-[#2b1212] border border-[#552020] rounded-lg hover:bg-[#3b1919] transition"
                    >
                      Investigate Evidence
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
