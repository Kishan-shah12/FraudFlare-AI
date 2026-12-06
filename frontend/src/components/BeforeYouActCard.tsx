// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  BeforeYouActCard Component
//  Actionable protection with STOP / VERIFY FIRST /
//  NO STRONG WARNING DETECTED guidance.
// ────────────────────────────────────────────────────────────

import { ShieldAlert, ShieldCheck, ShieldQuestion, CheckCircle2 } from 'lucide-react';
import type { ScanResponse } from '../lib/types';

interface BeforeYouActCardProps {
  result: ScanResponse;
  verdictText: string;
  recommendationText: string;
}

export function BeforeYouActCard({
  result,
  verdictText,
  recommendationText,
}: BeforeYouActCardProps) {
  const tier = result.risk_tier;
  const isStop = tier === 'CRITICAL' || tier === 'HIGH_RISK';
  const isVerify = tier === 'CAUTION';

  const decision = isStop
    ? {
        title: 'STOP',
        subtitle: 'Strong indicators of a scam. Do not proceed.',
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
        cardClass: 'border-rose-500/35 bg-rose-950/15',
        icon: <ShieldAlert className="w-6 h-6 text-rose-400" />,
      }
    : isVerify
      ? {
          title: 'VERIFY FIRST',
          subtitle: 'Insufficient evidence or concerning indicators. Independently verify.',
          badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
          cardClass: 'border-amber-500/35 bg-amber-950/15',
          icon: <ShieldQuestion className="w-6 h-6 text-amber-400" />,
        }
      : {
          title: 'NO STRONG WARNING DETECTED',
          subtitle: 'The scan found no strong indicators, but this does not guarantee safety.',
          badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
          cardClass: 'border-emerald-500/30 bg-emerald-950/10',
          icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
        };

  const evidencePoints =
    (result.reasons && result.reasons.length > 0
      ? result.reasons
      : result.why_blocked_evidence && result.why_blocked_evidence.length > 0
        ? result.why_blocked_evidence
        : [result.audit_trail.synthesis_breakdown.summary_explanation]
    ).slice(0, 4);

  return (
    <section
      id="before-you-act"
      aria-label="Before You Act safety recommendation"
      className={`rounded-2xl border p-5 sm:p-6 shadow-xl ${decision.cardClass}`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900/90 border border-slate-700 flex items-center justify-center shrink-0">
            {decision.icon}
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 m-0">
              Before You Act · In-Product Safety Warning
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-100 m-0">
              {decision.title}
            </h3>
            <p className="text-xs text-slate-300 m-0 mt-0.5">{decision.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${decision.badgeClass}`}>
            {result.risk_tier} · {result.overall_risk_score}/100
          </span>
        </div>
      </div>

      {/* Main reason & evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">
            Main Reason &amp; Key Evidence
          </p>
          <p className="text-sm font-semibold text-slate-100 mb-2">{verdictText}</p>
          <ul className="space-y-1.5 m-0 p-0 list-none">
            {evidencePoints.map((pt, i) => (
              <li key={i} className="text-xs sm:text-xs text-slate-300 flex items-start gap-2 break-words">
                <span className="text-cyan-400 mt-0.5 shrink-0">•</span>
                <span className="min-w-0 break-words">{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">
              Safest Next Action
            </p>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed m-0">
              {recommendationText}
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>
              This is an advisory safety warning. FraudFlare AI does not block banking or UPI apps directly.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BeforeYouActCard;
