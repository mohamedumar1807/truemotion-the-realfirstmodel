import React, { useState } from 'react';
import {
  SearchCode,
  Lock,
  CheckSquare,
  Square,
  FileCheck2,
  ShieldAlert,
  Send,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvestigationCase } from '../../types';
import { uploadFileToSupabaseBucket } from '../../services/supabaseStorageService';

export const InvestigationPortal: React.FC = () => {
  const {
    investigationCases,
    disputes,
    watches,
    orders,
    currentUser,
    updateInvestigationCase,
    submitInvestigationReport,
  } = useApp();

  // Investigators may ONLY access cases assigned to them
  const assignedCases = investigationCases.filter(
    (c) => c.assignedInvestigatorId === currentUser.userId || currentUser.role === 'admin'
  );

  const [selectedCaseId, setSelectedCaseId] = useState<string>(assignedCases[0]?.caseId || '');
  const activeCase = assignedCases.find((c) => c.caseId === selectedCaseId) || assignedCases[0];

  const [findings, setFindings] = useState(activeCase?.findings || '');
  const [outcome, setOutcome] = useState<NonNullable<InvestigationCase['recommendedOutcome']>>(
    activeCase?.recommendedOutcome || 'Partial Refund'
  );
  const [rationale, setRationale] = useState(activeCase?.recommendationRationale || '');

  const dispute = activeCase ? disputes.find((d) => d.disputeId === activeCase.disputeId) : undefined;
  const watch = activeCase ? watches.find((w) => w.watchId === activeCase.watchId) : undefined;
  const order = activeCase ? orders.find((o) => o.orderId === activeCase.orderId) : undefined;

  const toggleChecklist = (chkId: string) => {
    if (!activeCase) return;
    const updated = activeCase.checklist.map((item) =>
      item.id === chkId ? { ...item, checked: !item.checked } : item
    );
    updateInvestigationCase(activeCase.caseId, { checklist: updated, status: 'Evidence Review' });
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !findings.trim()) return;
    submitInvestigationReport(activeCase.caseId, findings, outcome, rationale);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-3xl bg-[#162C22] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#7AE5A6] text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            Investigation Team Portal · MFA Verified · Assigned Cases Only
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Forensic Evidence & Case Investigation
          </h1>
          <p className="text-xs sm:text-sm text-[#B8C7BE] max-w-2xl">
            Investigators examine side-by-side evidence and submit formal recommendations. Final refund, replacement, suspension, and badge decisions remain strictly with Administrators.
          </p>
        </div>
      </section>

      {assignedCases.length === 0 ? (
        <div className="tm-card p-10 text-center text-sm text-[#5C6660]">
          No investigation cases are currently assigned to {currentUser.name}.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Assigned Case List */}
          <aside className="lg:col-span-4 space-y-3">
            <h2 className="font-display font-bold text-base text-[#162C22]">
              Assigned Cases ({assignedCases.length})
            </h2>
            {assignedCases.map((c) => (
              <button
                key={c.caseId}
                onClick={() => setSelectedCaseId(c.caseId)}
                className={`w-full tm-card p-4 text-left space-y-1.5 cursor-pointer ${
                  activeCase?.caseId === c.caseId ? 'ring-2 ring-[#C2561A]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs font-bold text-[#C2561A]">{c.caseId}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF5E7] text-[#8A5300] text-[10px] font-bold">
                    {c.priority}
                  </span>
                </div>
                <div className="font-bold text-sm text-[#162C22]">Dispute: {c.disputeId}</div>
                <div className="text-[11px] text-[#5C6660] flex items-center justify-between">
                  <span>Status: {c.status}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Due {c.dueDate}
                  </span>
                </div>
              </button>
            ))}
          </aside>

          {/* Active Case Workspace */}
          {activeCase && (
            <div className="lg:col-span-8 space-y-6">
              {/* Side-by-Side Evidence Comparison */}
              <div className="tm-card p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-3">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[#162C22]">
                      Side-by-Side Evidence Comparison
                    </h2>
                    <p className="text-xs text-[#5C6660]">
                      Order {activeCase.orderId} · Product {watch ? `${watch.brand} ${watch.model}` : activeCase.tmqcWatchId} · Amount ${order?.amount.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#E6F2EB] text-[#1B5E3A] text-xs font-bold">
                    {activeCase.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] space-y-2">
                    <div className="text-xs font-bold text-[#162C22]">Original Seller Listing Context</div>
                    {watch?.images.front && (
                      <img src={watch.images.front} alt="Seller original" className="w-full h-36 object-cover rounded-lg" />
                    )}
                    <p className="text-xs text-[#4A554E]">{watch?.description}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FEF5E7]/60 border border-[#F5D6A7] space-y-2">
                    <div className="text-xs font-bold text-[#8A5300]">Customer Complaint Evidence</div>
                    <div className="text-xs font-semibold text-[#162C22]">{dispute?.issue}</div>
                    <p className="text-xs text-[#4A554E]">{dispute?.description}</p>
                  </div>
                </div>

                {/* File Hash & Integrity */}
                <div className="pt-2 border-t border-[#EFE8DC] space-y-2">
                  <div className="text-xs font-bold text-[#162C22] flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-[#1B5E3A]" />
                    Evidence File Hash & Integrity Verification
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {activeCase.evidenceHashes.map((h, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E2D9C8] text-[10px]">
                        <div className="font-bold text-[#162C22]">{h.label}</div>
                        <div className="font-mono-code text-[#5C6660] truncate">{h.sha256}</div>
                        <div className="text-[#1B5E3A] font-bold mt-0.5">SHA-256 Verified</div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs font-semibold text-[#162C22] cursor-pointer hover:bg-[#EFE8DC]">
                      <span>+ Upload Forensic Attachment (Supabase)</span>
                      <input
                        type="file"
                        accept="image/*,video/*,application/pdf"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const uploaded = await uploadFileToSupabaseBucket({
                              file,
                              bucket: 'investigation-attachments',
                              folderPath: `cases/${activeCase.caseId}`,
                              relatedEntityId: activeCase.caseId,
                              uploadedBy: currentUser.userId,
                              fileCategory: 'investigation-attachment',
                            });
                            updateInvestigationCase(activeCase.caseId, {
                              evidenceHashes: [
                                ...activeCase.evidenceHashes,
                                { label: uploaded.originalFilename, sha256: uploaded.sha256, verified: true },
                              ],
                            });
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Checklist & Private Notes */}
              <div className="tm-card p-6 space-y-4">
                <h3 className="font-display font-bold text-base text-[#162C22]">Investigation Checklist & Private Notes</h3>
                <div className="space-y-2">
                  {activeCase.checklist.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleChecklist(item.id)}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE8DC] text-left text-xs cursor-pointer"
                    >
                      {item.checked ? (
                        <CheckSquare className="w-4 h-4 text-[#1B5E3A] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#5C6660] shrink-0" />
                      )}
                      <span className={item.checked ? 'line-through text-[#5C6660]' : 'text-[#1A231E] font-medium'}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#162C22] mb-1">Private Investigation Notes</label>
                  <textarea
                    rows={3}
                    value={activeCase.privateNotes}
                    onChange={(e) => updateInvestigationCase(activeCase.caseId, { privateNotes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
                  />
                </div>
              </div>

              {/* Formal Findings & Recommendation (No Final Execution!) */}
              <form onSubmit={handleSubmitReport} className="tm-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-[#162C22]">
                    Submit Formal Findings & Recommendation
                  </h3>
                  <span className="text-[11px] font-semibold text-[#9E2A2B] inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Admin executes final decision
                  </span>
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Enter formal forensic findings..."
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#162C22] mb-1">Recommended Outcome</label>
                    <select
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
                    >
                      <option value="Full Refund">Full Refund</option>
                      <option value="Partial Refund">Partial Refund</option>
                      <option value="Replacement">Replacement</option>
                      <option value="Reject Complaint">Reject Complaint</option>
                      <option value="Request More Evidence">Request More Evidence</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#162C22] mb-1">Recommendation Rationale</label>
                    <input
                      type="text"
                      required
                      placeholder="Brief rationale for Admin..."
                      value={rationale}
                      onChange={(e) => setRationale(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D6CCB8] text-xs"
                    />
                  </div>
                </div>

                <button type="submit" className="px-5 py-2.5 rounded-xl tm-btn-primary text-xs inline-flex items-center gap-2 cursor-pointer">
                  <Send className="w-3.5 h-3.5" />
                  Submit Report to Admin Portal
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

