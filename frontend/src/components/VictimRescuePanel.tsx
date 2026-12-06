// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  VictimRescuePanel Component
//  Compact post-incident guidance without collecting sensitive data.
// ────────────────────────────────────────────────────────────

import { useState } from 'react';
import { LifeBuoy, PhoneCall, ExternalLink, Lock } from 'lucide-react';

type IncidentType = 'clicked_link' | 'shared_otp' | 'transferred_money' | 'installed_app';

interface RescueGuide {
  id: IncidentType;
  label: string;
  steps: string[];
}

const RESCUE_GUIDES: RescueGuide[] = [
  {
    id: 'clicked_link',
    label: 'I clicked a suspicious link',
    steps: [
      'Close the page immediately and do not enter any personal details, OTP, or password.',
      'If you downloaded anything, delete it without opening it.',
      'Clear your browser history/site data and run a device security scan.',
      'Monitor your bank and email accounts for unusual logins.',
    ],
  },
  {
    id: 'shared_otp',
    label: 'I shared an OTP or password',
    steps: [
      'Contact your bank immediately using the official number on the back of your card or official app to freeze/block compromised cards or netbanking.',
      'Change your banking, email, and UPI passwords/PINs from a trusted device right away.',
      'Enable two-factor authentication (2FA) on your email and key accounts.',
      'Call India Cybercrime Helpline 1930 immediately if unauthorized transactions occur.',
    ],
  },
  {
    id: 'transferred_money',
    label: 'I transferred money',
    steps: [
      'Call the India National Cybercrime Helpline 1930 immediately (every minute matters for freezing funds).',
      'Contact your bank using its official customer care number to report the fraudulent transaction and request a hold/dispute.',
      'File a formal report at https://cybercrime.gov.in/ as soon as possible.',
      'Preserve all evidence: UPI/bank transaction IDs (UTR), screenshots, chat logs, and caller numbers.',
    ],
  },
  {
    id: 'installed_app',
    label: 'I installed a suspicious application',
    steps: [
      'Turn off Wi-Fi and mobile data (or enable Airplane Mode) immediately to stop remote access.',
      'Uninstall the unknown APK / remote-control app from Device Settings → Apps.',
      'Check Settings for Accessibility / Device Admin permissions and revoke unknown apps.',
      'From a separate trusted device, change your banking passwords and alert your bank.',
    ],
  },
];

export function VictimRescuePanel() {
  const [selected, setSelected] = useState<IncidentType>('transferred_money');
  const activeGuide = RESCUE_GUIDES.find((g) => g.id === selected) ?? RESCUE_GUIDES[0];

  return (
    <section
      id="victim-rescue-panel"
      aria-label="Victim Rescue guidance"
      className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 m-0">
              Victim Rescue — Immediate Action Guide
            </h3>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              Select what happened to get step-by-step recovery guidance. We never ask for or store OTPs or passwords.
            </p>
          </div>
        </div>
      </div>

      {/* Incident selector buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
        {RESCUE_GUIDES.map((guide) => {
          const isActive = guide.id === selected;
          return (
            <button
              key={guide.id}
              type="button"
              onClick={() => setSelected(guide.id)}
              className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              {guide.label}
            </button>
          );
        })}
      </div>

      {/* Instructions + India Helplines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl bg-slate-950/75 border border-slate-800 p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5 font-semibold">
            Recommended Steps: {activeGuide.label}
          </p>
          <ol className="space-y-2 m-0 pl-4 text-xs sm:text-sm text-slate-200">
            {activeGuide.steps.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-rose-300 mb-2 font-semibold flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> India Financial Fraud Helplines
            </p>
            <ul className="space-y-1.5 m-0 p-0 list-none text-xs text-slate-300">
              <li>
                <strong className="text-slate-100">Helpline:</strong> Call <span className="font-mono text-cyan-300 font-bold">1930</span> promptly
              </li>
              <li>
                <strong className="text-slate-100">Portal:</strong>{' '}
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  cybercrime.gov.in <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>Preserve transaction IDs, messages, and screenshots.</li>
            </ul>
          </div>
          <p className="text-[11px] text-slate-400 m-0 pt-2 border-t border-slate-800 flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Reporting promptly improves the chance of freezing funds, though recovery cannot be guaranteed.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default VictimRescuePanel;
