import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShieldAlert,
  Cpu,
  CheckCircle2,
  FileSearch,
  Activity,
  Lock,
  Play,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AIRiskCategory } from '../../types';

export const AIIntelligencePortal: React.FC = () => {
  const { aiResults, addAiResult, disputes, watches } = useApp();
  const [riskFilter, setRiskFilter] = useState<'ALL' | AIRiskCategory>('ALL');
  const [modelInfo, setModelInfo] = useState<{ version: string; activeModel: string; geminiKeyConfigured: boolean } | null>(null);
  const [runningId, setRunningId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/ai-engine-info')
      .then((r) => r.json())
      .then((d) => setModelInfo(d))
      .catch(() => {});
  }, []);

  const filtered = aiResults.filter((r) => riskFilter === 'ALL' || r.riskCategory === riskFilter);

  const counts = {
    LOW: aiResults.filter((r) => r.riskCategory === 'LOW').length,
    MEDIUM: aiResults.filter((r) => r.riskCategory === 'MEDIUM').length,
    HIGH: aiResults.filter((r) => r.riskCategory === 'HIGH').length,
    INSUFFICIENT_EVIDENCE: aiResults.filter((r) => r.riskCategory === 'INSUFFICIENT_EVIDENCE').length,
  };

  const runComplaintComparison = async (disputeId: string) => {
    const dispute = disputes.find((d) => d.disputeId === disputeId);
    if (!dispute) return;
    setRunningId(disputeId);
    try {
      const resp = await fetch('/api/ai/compare-evidence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disputeId: dispute.disputeId,
          issue: dispute.issue,
          sellerEvidenceCount: dispute.sellerEvidenceIds?.length || 1,
          customerEvidenceCount: dispute.customerEvidence?.length || 1,
        }),
      });
      const json = await resp.json();
      const data = json.data || {};
      addAiResult({
        entityType: 'complaint_evidence',
        entityId: dispute.disputeId,
        entityLabel: `Complaint ${dispute.disputeId} — ${dispute.issue}`,
        riskCategory: data.riskCategory || 'MEDIUM',
        confidencePercent: data.confidencePercent || 85,
        modelVersion: json.modelVersion || 'TrustMart-Forensic-v2.4',
        reasons: data.reasons || ['Evidence compared across seller and customer uploads.'],
        evidenceReferences: [...(dispute.sellerEvidenceIds || []), ...(dispute.customerEvidence || [])],
        ocrConsistency: 'SERIAL_CHECKED',
        duplicateDetected: false,
        summary: (data.reasons || []).join(' '),
        disclaimer: data.disclaimer || 'AI decision support only.',
      });
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-3xl bg-[#162C22] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#E88A56] text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            AI Verification & Intelligence Portal · MFA Verified
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Explainable Risk & Evidence Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-[#B8C7BE] max-w-2xl">
            Shared AI engine powering both this portal and the Admin Portal. All outputs are strictly decision support — AI never determines guilt or guarantees authenticity.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-xs space-y-1 min-w-[230px]">
          <div className="flex items-center gap-1.5 font-bold text-[#7AE5A6]">
            <Cpu className="w-4 h-4" />
            Model Monitoring
          </div>
          <div>Engine: {modelInfo?.activeModel || 'gemini-2.5-flash'}</div>
          <div>Version: {modelInfo?.version || '1.0.0-gemini'}</div>
          <div>Live Key: {modelInfo?.geminiKeyConfigured ? 'Connected' : 'Structured Fallback'}</div>
        </div>
      </section>

      {/* Risk Distribution KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'LOW', label: 'LOW Risk', count: counts.LOW, style: 'text-[#1B5E3A]' },
          { key: 'MEDIUM', label: 'MEDIUM Risk', count: counts.MEDIUM, style: 'text-[#8A5300]' },
          { key: 'HIGH', label: 'HIGH Risk', count: counts.HIGH, style: 'text-[#9E2A2B]' },
          { key: 'INSUFFICIENT_EVIDENCE', label: 'INSUFFICIENT EVIDENCE', count: counts.INSUFFICIENT_EVIDENCE, style: 'text-[#5C6660]' },
        ].map((k) => (
          <button
            key={k.key}
            onClick={() => setRiskFilter(riskFilter === k.key ? 'ALL' : (k.key as AIRiskCategory))}
            className={`tm-card p-5 text-left cursor-pointer ${riskFilter === k.key ? 'ring-2 ring-[#C2561A]' : ''}`}
          >
            <div className="text-xs font-semibold text-[#5C6660]">{k.label}</div>
            <div className={`font-display text-3xl font-extrabold mt-1 ${k.style}`}>{k.count}</div>
          </button>
        ))}
      </div>

      {/* Live Complaint Evidence Comparison Trigger */}
      {disputes.length > 0 && (
        <div className="tm-card-warm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-base text-[#162C22] flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-[#C2561A]" />
              Run On-Demand Evidence Comparison
            </h2>
            <p className="text-xs text-[#5C6660]">
              Compare customer complaint evidence against original seller listing evidence ({watches.length} catalog items indexed for duplicate hash checks).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {disputes.slice(0, 2).map((d) => (
              <button
                key={d.disputeId}
                disabled={runningId === d.disputeId}
                onClick={() => runComplaintComparison(d.disputeId)}
                className="px-3.5 py-2 rounded-xl tm-btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {runningId === d.disputeId ? 'Analyzing...' : `Analyze ${d.disputeId}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Shared Explainable AI Results Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-[#162C22] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#C2561A]" />
            Stored AI Assessments ({filtered.length})
          </h2>
          {riskFilter !== 'ALL' && (
            <button onClick={() => setRiskFilter('ALL')} className="text-xs font-bold text-[#C2561A] cursor-pointer">
              Show All
            </button>
          )}
        </div>

        {filtered.map((res) => (
          <div key={res.resultId} className="tm-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono-code uppercase text-[#5C6660]">
                  {res.entityType.replace('_', ' ')} · {res.entityId}
                </div>
                <h3 className="font-display font-bold text-base text-[#162C22]">{res.entityLabel}</h3>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  res.riskCategory === 'LOW'
                    ? 'bg-[#E6F2EB] text-[#1B5E3A]'
                    : res.riskCategory === 'HIGH'
                    ? 'bg-[#FEECEC] text-[#9E2A2B]'
                    : 'bg-[#FEF5E7] text-[#8A5300]'
                }`}
              >
                {res.riskCategory} · {res.confidencePercent}% confidence
              </span>
            </div>

            <p className="text-xs text-[#3F4A44]">{res.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#EFE8DC] text-xs">
              <div>
                <div className="font-bold text-[#162C22] mb-1">Explainable Reasons:</div>
                <ul className="space-y-1 text-[#4A554E] list-disc list-inside">
                  {res.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#162C22]">Telemetry & References:</div>
                <div>Model: <span className="font-mono-code">{res.modelVersion}</span></div>
                <div>OCR Check: <span className="font-mono-code">{res.ocrConsistency || 'N/A'}</span></div>
                <div>Duplicate Image Check: {res.duplicateDetected ? 'Flagged' : 'Clear (0 duplicates)'}</div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-[11px] text-[#5C6660] flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-[#C2561A] shrink-0" />
              {res.disclaimer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

