// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  VictimRescuePanel Component
//  Compact post-incident guidance, direct 1930 phone call,
//  and live scam complaint filing without collecting OTPs/passwords.
// ────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { LifeBuoy, PhoneCall, ExternalLink, Lock, Flag, CheckCircle2, AlertCircle } from 'lucide-react';
import { submitScamReport } from '../lib/api';
import type { ScanResponse } from '../lib/types';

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

interface VictimRescuePanelProps {
  scanResult?: ScanResponse | null;
}

export function VictimRescuePanel({ scanResult = null }: VictimRescuePanelProps) {
  const [selected, setSelected] = useState<IncidentType>('transferred_money');
  const activeGuide = RESCUE_GUIDES.find((g) => g.id === selected) ?? RESCUE_GUIDES[0];

  // Direct Scam Complaint / Report Form (auto-filled from latest scan, editable by user)
  const [reportTarget, setReportTarget] = useState('');
  const [reportType, setReportType] = useState('bank_kyc_scam');
  const [reportDetails, setReportDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    if (!scanResult) return;
    const urlTarget = scanResult.audit_trail?.url_analysis?.url_analyzed;
    const senderTarget = scanResult.audit_trail?.sender_analysis?.sender_analyzed;
    const autoTarget = urlTarget || senderTarget || '';
    if (autoTarget) setReportTarget(autoTarget);

    const intent = scanResult.audit_trail?.intent_analysis?.detected_intent;
    if (intent === 'KYC_VERIFICATION' || intent === 'OTP_HARVEST') {
      setReportType('bank_kyc_scam');
    } else if (intent === 'LOTTERY_REWARD') {
      setReportType('fake_job_lottery');
    } else if (intent === 'FINANCIAL_EXTORTION') {
      setReportType('digital_arrest');
    } else if (urlTarget) {
      setReportType('phishing_url');
    }

    const tactics = scanResult.scam_dna?.detected_tactics?.map((t) => t.tactic).join(', ');
    const summaryLines = [
      `Scan Verdict: ${scanResult.verdict} (Risk Score: ${scanResult.overall_risk_score}/100 - ${scanResult.risk_tier})`,
      tactics ? `Detected Tactics: ${tactics}` : null,
      scanResult.reasons?.[0] ? `Key Evidence: ${scanResult.reasons[0]}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    setReportDetails(summaryLines.slice(0, 1000));
    setReportSuccess(null);
    setReportError(null);
  }, [scanResult]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget.trim() || submitting) return;
    setSubmitting(true);
    setReportSuccess(null);
    setReportError(null);

    let refId = '';
    try {
      const res = await submitScamReport({
        target: reportTarget,
        type: reportType,
        details: reportDetails,
      });
      refId = res.report_id.slice(0, 8);
      setReportSuccess(`Complaint recorded (Ref: ${refId}…). Opening your email app…`);
    } catch {
      setReportSuccess('Opening your email app with the pre-filled scam report…');
    } finally {
      setSubmitting(false);
    }

    const subject = encodeURIComponent(
      `[FraudFlare AI Scam Report] ${reportType.replace(/_/g, ' ').toUpperCase()} — ${reportTarget.trim()}`
    );
    const body = encodeURIComponent(
      [
        'Scam / Cybercrime Report',
        '------------------------',
        refId ? `FraudFlare Reference ID: ${refId}` : null,
        `Reported Target (URL / Phone / UPI): ${reportTarget.trim()}`,
        `Category: ${reportType.replace(/_/g, ' ')}`,
        '',
        'Incident Details:',
        reportDetails.trim() || 'No additional details provided.',
        '',
        'Note: Please attach screenshots and transaction IDs (UTR) if applicable.',
      ]
        .filter((line) => line !== null)
        .join('\n')
    );

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="victim-rescue-panel"
      aria-label="Victim Rescue guidance"
      className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 m-0">
              Victim Rescue — Immediate Action &amp; Complaint Filing
            </h3>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              Select what happened, call 1930 directly, or file a scam report. We never ask for or store OTPs or passwords.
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

      {/* Instructions + India Helplines (tel:1930) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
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
          <div className="space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-rose-300 m-0 font-semibold flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> India Cybercrime Bureau
            </p>
            <a
              href="tel:1930"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call 1930 (Open Phone App)</span>
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 transition-colors"
            >
              <span>Report at cybercrime.gov.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <p className="text-[11px] text-slate-400 m-0">
              Preserve transaction IDs (UTR), messages, and screenshots.
            </p>
          </div>
          <p className="text-[11px] text-slate-400 m-0 pt-2 border-t border-slate-800 flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Reporting promptly improves the chance of freezing funds, though recovery cannot be guaranteed.
            </span>
          </p>
        </div>
      </div>

      {/* Direct Scam Complaint Filing Form */}
      <form
        onSubmit={handleReportSubmit}
        className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-amber-400 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-100 m-0">
              File a Scam Report Directly
            </h4>
          </div>
          {scanResult && (
            <span className="text-[11px] font-mono text-cyan-300">
              Auto-filled from latest scan (editable)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="report-target" className="block mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Scammer URL, Phone Number, or UPI ID <span className="text-rose-500">*</span>
            </label>
            <input
              id="report-target"
              type="text"
              required
              minLength={2}
              value={reportTarget}
              onChange={(e) => setReportTarget(e.target.value)}
              placeholder="e.g. https://sbi-kyc-verify.top or +919876543210 or scammer@okaxis"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
            />
          </div>

          <div>
            <label htmlFor="report-type" className="block mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Scam Category
            </label>
            <select
              id="report-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-sm text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
            >
              <option value="bank_kyc_scam">Bank / KYC Scam</option>
              <option value="upi_payment_fraud">UPI / Payment Fraud</option>
              <option value="digital_arrest">Digital Arrest / Extortion</option>
              <option value="fake_job_lottery">Fake Job / Lottery</option>
              <option value="phishing_url">Suspicious URL</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="report-details" className="block mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Incident Details (Do NOT enter OTPs or passwords)
          </label>
          <textarea
            id="report-details"
            rows={2}
            maxLength={1000}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Describe what happened (e.g., caller claimed to be from bank and asked to click link)..."
            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
          />
        </div>

        {reportSuccess && (
          <div role="status" className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{reportSuccess}</span>
          </div>
        )}
        {reportError && (
          <div role="alert" className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{reportError}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !reportTarget.trim()}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-50 cursor-pointer transition-all"
          >
            {submitting ? 'Submitting Report…' : 'Submit Scam Report'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default VictimRescuePanel;
