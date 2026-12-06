// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  ScamDnaPanel Component
//  "Scam DNA — Understand the Attack Behind the Message"
// ────────────────────────────────────────────────────────────

import { Dna, ArrowRight, Quote, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { ScamDnaResult } from '../lib/types';

interface ScamDnaPanelProps {
  scamDna?: ScamDnaResult | null;
}

export function ScamDnaPanel({ scamDna }: ScamDnaPanelProps) {
  if (!scamDna) return null;

  const { detected_tactics, attack_sequence, summary } = scamDna;

  return (
    <section
      id="scam-dna-panel"
      aria-label="Scam DNA analysis"
      className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 shadow-xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Dna className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 m-0">
              Scam DNA — Understand the Attack Behind the Message
            </h3>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              {summary}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-indigo-500/10 border border-indigo-400/30 text-indigo-300">
          {detected_tactics.length} {detected_tactics.length === 1 ? 'Tactic' : 'Tactics'} Detected
        </span>
      </div>

      {/* 4-Stage Attack Sequence */}
      {attack_sequence && (
        <div className="mb-5 p-4 rounded-xl bg-slate-950/75 border border-slate-800/90">
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 font-semibold">
            Attack Sequence
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 items-stretch">
            {[
              { label: '1. Attack Claim', value: attack_sequence.attack_claim, color: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-300' },
              { label: '2. Psychological Pressure', value: attack_sequence.psychological_pressure, color: 'border-amber-500/30 bg-amber-500/5 text-amber-300' },
              { label: '3. Requested Action', value: attack_sequence.requested_action, color: 'border-orange-500/30 bg-orange-500/5 text-orange-300' },
              { label: '4. Potential Victim Loss', value: attack_sequence.potential_victim_loss, color: 'border-rose-500/30 bg-rose-500/5 text-rose-300' },
            ].map((step, idx) => (
              <div key={step.label} className="flex items-center gap-2">
                <div className={`flex-1 h-full rounded-lg border p-3 min-w-0 ${step.color}`}>
                  <p className="text-[11px] sm:text-[10px] font-mono uppercase tracking-wider opacity-80 mb-1 font-bold">
                    {step.label}
                  </p>
                  <p className="text-xs sm:text-xs text-slate-200 leading-snug m-0 break-words">
                    {step.value}
                  </p>
                </div>
                {idx < 3 && (
                  <ArrowRight className="hidden md:block w-4 h-4 text-slate-600 shrink-0" aria-hidden />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Individual Tactics */}
      {detected_tactics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {detected_tactics.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {item.tactic}
                </span>
              </div>

              <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 flex items-start gap-2">
                <Quote className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden />
                <p className="text-xs font-mono text-slate-200 m-0 break-words">
                  &ldquo;{item.supporting_text}&rdquo;
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed m-0">
                <span className="font-semibold text-slate-200">Why it is suspicious: </span>
                {item.why_suspicious}
              </p>

              <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-3 py-2 flex items-start gap-2 mt-auto">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" aria-hidden />
                <p className="text-xs text-emerald-200/90 leading-relaxed m-0">
                  <span className="font-semibold text-emerald-300">What to do instead: </span>
                  {item.what_to_do_instead}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-xs text-slate-400">
          No specific manipulation tactics were triggered by the submitted text. Always verify unfamiliar senders independently.
        </div>
      )}
    </section>
  );
}

export default ScamDnaPanel;
