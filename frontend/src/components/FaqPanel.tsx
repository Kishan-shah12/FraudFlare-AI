// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  FaqPanel Component
//  Accessible accordion FAQ covering detection, Scam DNA,
//  privacy, limitations, and Victim Rescue.
// ────────────────────────────────────────────────────────────

import { useState } from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how-it-works',
    question: 'How does FraudFlare AI detect scams?',
    answer:
      'FraudFlare AI runs three intelligence checks in parallel: URL Intelligence (typosquatting, high-risk TLDs, brand impersonation), Sender Intelligence (personal mobile numbers vs. official TRAI DLT headers), and Intent Intelligence (urgency, fear, credential harvesting, and financial temptation). It combines these signals into a 0–100 risk score and plain-language advice.',
  },
  {
    id: 'scam-dna',
    question: 'What is Scam DNA?',
    answer:
      'Scam DNA breaks down the psychological tactics behind a suspicious message—such as Authority Impersonation, Fear Manipulation, Artificial Urgency, Financial Temptation, Credential Harvesting, and Payment Manipulation—and quotes the exact phrase from your message so you can see why it is risky.',
  },
  {
    id: 'not-analysed',
    question: 'Why does an agent say "NOT ANALYSED" instead of "SAFE"?',
    answer:
      'If a message does not contain a URL (for example, a phone-redirect scam) or an optional external check is unavailable, FraudFlare AI labels that agent NOT ANALYSED rather than falsely marking it SAFE. Missing information is never treated as proof of legitimacy.',
  },
  {
    id: 'low-risk-guarantee',
    question: 'Does a low-risk score guarantee that a message or link is safe?',
    answer:
      'No. FraudFlare AI provides an explainable risk assessment and safety guidance, not a 100% guarantee. It does not block bank or UPI transactions or verify every sender identity. Always verify sensitive requests independently through official apps or customer care numbers.',
  },
  {
    id: 'privacy-urls-otps',
    question: 'Does FraudFlare AI visit suspicious links or store my OTPs/passwords?',
    answer:
      'No. FraudFlare AI never automatically visits or fetches user-submitted suspicious URLs, and it never asks for or stores raw OTPs, PINs, or passwords. Phone numbers, OTPs, and card numbers are masked before audit logging.',
  },
  {
    id: 'already-paid',
    question: 'What should I do if I already shared an OTP or transferred money?',
    answer:
      'Use the Victim Rescue panel above right away: contact your bank using its official number, call the India National Cybercrime Helpline 1930 immediately, report the incident at https://cybercrime.gov.in/, and preserve all transaction IDs (UTR), messages, and screenshots.',
  },
  {
    id: 'quiz-share',
    question: 'How does the Scam Awareness Quiz work?',
    answer:
      'Pick any of the 3 themed 10-question sets in the Scam Awareness Quiz, decide whether each real-world scenario is a Scam or Not a Scam, read the instant explanation, and use Share Quiz or Share Score with Friends to challenge others.',
  },
];

export function FaqPanel() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq-panel"
      aria-label="Frequently Asked Questions"
      className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 shadow-xl"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-100 m-0">
            Frequently Asked Questions (FAQ)
          </h3>
          <p className="text-xs text-slate-400 m-0 mt-0.5">
            Quick answers about how FraudFlare AI works, privacy, and scam safety.
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl bg-slate-950/75 border border-slate-800 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(item.id)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-800/40 transition-colors"
              >
                <span className="text-xs sm:text-sm font-semibold text-slate-100 leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-cyan-400' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-3.5 pt-1 border-t border-slate-800/80">
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed m-0">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FaqPanel;
