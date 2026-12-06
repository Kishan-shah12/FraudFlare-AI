// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  ScamQuizPanel Component
//  Interactive 10-question Scam vs. Not Scam Quiz across
//  multiple themed sets, with Share Quiz & Score Challenge.
// ────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { HelpCircle, Share2, CheckCircle2, XCircle, RotateCcw, ArrowRight, Check, Award } from 'lucide-react';

interface QuizQuestion {
  id: string;
  sender: string;
  channel: string;
  message: string;
  isScam: boolean;
  explanation: string;
}

interface QuizSet {
  id: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

const QUIZ_SETS: QuizSet[] = [
  {
    id: 'set-1',
    title: 'Set 1: Banking & KYC',
    subtitle: '10 questions on bank alerts, OTPs, and account warnings',
    questions: [
      {
        id: 's1-q1',
        sender: '+919876543210',
        channel: 'SMS',
        message: 'Your SBI account will be suspended today. Complete your KYC immediately at https://sbi-kyc-verify.top.',
        isScam: true,
        explanation: 'Scam! Uses a personal 10-digit mobile number, artificial urgency ("today / immediately"), fear of suspension, and a suspicious .top domain.',
      },
      {
        id: 's1-q2',
        sender: 'VM-HDFCBK',
        channel: 'SMS',
        message: 'Dear Customer, Rs. 1,250.00 debited from A/C **4821 on 06-Dec-26. If not done by you, call 1800-202-6161 or report in HDFC MobileBanking app.',
        isScam: false,
        explanation: 'Legitimate alert! Uses a registered DLT header, includes no third-party link, and directs you to the official app/toll-free number.',
      },
      {
        id: 's1-q3',
        sender: '+919811223344',
        channel: 'WhatsApp',
        message: 'Hello sir, I am calling from RBI KYC Desk. Share your 6-digit OTP to stop your debit card from blocking.',
        isScam: true,
        explanation: 'Scam! Banks and the RBI never ask for your OTP over WhatsApp or phone calls. This is credential harvesting.',
      },
      {
        id: 's1-q4',
        sender: 'AX-ICICIB',
        channel: 'SMS',
        message: 'OTP for your ICICI NetBanking login is 482910. Valid for 5 mins. NEVER share this OTP with anyone, including bank staff.',
        isScam: false,
        explanation: 'Legitimate OTP! Contains an explicit anti-phishing warning ("NEVER share this OTP") and no clickable link.',
      },
      {
        id: 's1-q5',
        sender: 'support@axis-verify-alert.xyz',
        channel: 'Email',
        message: 'Urgent: Your Axis Bank reward points worth ₹8,400 expire in 2 hours. Claim now by entering your card CVV and PIN.',
        isScam: true,
        explanation: 'Scam! Combines artificial urgency (2 hours), financial temptation, a suspicious .xyz domain, and asks for CVV/PIN.',
      },
      {
        id: 's1-q6',
        sender: 'AD-SBIINB',
        channel: 'SMS',
        message: 'Your SBI Credit Card statement for Dec 2026 is generated. Total due: Rs. 4,120. View statement inside the official SBI Card app.',
        isScam: false,
        explanation: 'Legitimate notification! Uses an official DLT header and tells you to check inside the official app rather than clicking an external link.',
      },
      {
        id: 's1-q7',
        sender: '+919900112233',
        channel: 'SMS',
        message: 'Dear user, your PAN card is not linked with bank. Account will freeze tonight. Click http://pan-link-update.club to verify.',
        isScam: true,
        explanation: 'Scam! Personal GSM sender + fear of account freeze tonight + high-risk .club lookalike domain.',
      },
      {
        id: 's1-q8',
        sender: 'VM-KOTAKB',
        channel: 'SMS',
        message: 'Thank you for visiting Kotak Mahindra Bank branch. For feedback, please use our official website kotak.com.',
        isScam: false,
        explanation: 'Legitimate message! Uses an official DLT header and references the verified kotak.com domain with no urgent demand.',
      },
      {
        id: 's1-q9',
        sender: '+918877665544',
        channel: 'WhatsApp',
        message: 'Your NetBanking password has expired. Download AnyDesk app and share the 9-digit code so our agent can renew it.',
        isScam: true,
        explanation: 'Scam! Asking you to install remote-access apps like AnyDesk gives scammers full control over your phone and banking apps.',
      },
      {
        id: 's1-q10',
        sender: 'JK-PNBSMS',
        channel: 'SMS',
        message: 'INR 500.00 credited to your PNB A/C **9012 via UPI. Available balance: INR 14,320.00.',
        isScam: false,
        explanation: 'Legitimate credit alert! Standard bank balance notification with no links, no urgency, and no request for action.',
      },
    ],
  },
  {
    id: 'set-2',
    title: 'Set 2: UPI, Jobs & Offers',
    subtitle: '10 questions on QR traps, fake jobs, and prize scams',
    questions: [
      {
        id: 's2-q1',
        sender: '+919822334455',
        channel: 'WhatsApp',
        message: 'Earn ₹5,000 per day from home liking YouTube videos! Pay ₹999 registration fee immediately to secure your guaranteed job.',
        isScam: true,
        explanation: 'Scam! Unrealistic daily income + advance registration fee is a classic part-time job scam.',
      },
      {
        id: 's2-q2',
        sender: '+919765432109',
        channel: 'WhatsApp',
        message: 'I am sending you ₹2,500 on PhonePe for the OLX sofa. Scan this QR code and enter your UPI PIN to RECEIVE the money.',
        isScam: true,
        explanation: 'Scam! You NEVER need to scan a QR code or enter your UPI PIN to receive money—doing so actually deducts money from your account.',
      },
      {
        id: 's2-q3',
        sender: 'VM-AMAZON',
        channel: 'SMS',
        message: 'Your Amazon order #402-119283 has been delivered and handed to reception. View details in the Amazon app.',
        isScam: false,
        explanation: 'Legitimate delivery update! Contains no suspicious link, no payment demand, and directs you to the official app.',
      },
      {
        id: 's2-q4',
        sender: 'hr@tata-careers-offer.top',
        channel: 'Email',
        message: 'Congratulations! You are selected for Tata Consultancy work-from-home role. Deposit ₹3,500 refundable laptop security fee today.',
        isScam: true,
        explanation: 'Scam! Legitimate employers never ask candidates to pay a security deposit for a job or laptop, and the domain is .top.',
      },
      {
        id: 's2-q5',
        sender: 'VM-BLUDRT',
        channel: 'SMS',
        message: 'Shipment AWB 77482910 is out for delivery today. Share delivery code 4912 only with the BlueDart executive at your doorstep.',
        isScam: false,
        explanation: 'Legitimate courier SMS! Standard doorstep delivery PIN with no external link or payment request.',
      },
      {
        id: 's2-q6',
        sender: '+919123456780',
        channel: 'WhatsApp',
        message: 'KBC Lucky Draw Winner! You won ₹25 Lakh! Send ₹4,500 processing tax to claim your prize within 3 hours.',
        isScam: true,
        explanation: 'Scam! Classic lottery advance-fee fraud combining prize temptation, urgency, and an upfront fee.',
      },
      {
        id: 's2-q7',
        sender: 'AX-IRCTCR',
        channel: 'SMS',
        message: 'PNR 4512890123: Confirmed 1AC Coach H1 Seat 12 for Train 12952 on 10-Dec. Happy Journey! -IRCTC',
        isScam: false,
        explanation: 'Legitimate booking confirmation! Official railway header with booking details and zero links or fee requests.',
      },
      {
        id: 's2-q8',
        sender: '+918999112233',
        channel: 'WhatsApp',
        message: 'Join our VIP Stock Tips group—guaranteed 300% profit in 7 days! Minimum investment ₹10,000 via UPI.',
        isScam: true,
        explanation: 'Scam! Guaranteed high returns (300% in 7 days) via WhatsApp groups are illegal investment scams.',
      },
      {
        id: 's2-q9',
        sender: 'JM-SWIGGY',
        channel: 'SMS',
        message: 'Your Swiggy order is on the way! Track live in the Swiggy app.',
        isScam: false,
        explanation: 'Legitimate order update! Official sender ID, no third-party link, and no sensitive information requested.',
      },
      {
        id: 's2-q10',
        sender: '+919000112233',
        channel: 'SMS',
        message: 'Your Google Pay cashback of ₹1,999 is pending. Approve the collect request notification in GPay to claim it.',
        isScam: true,
        explanation: 'Scam! Approving a UPI collect request sends money OUT of your account—cashback never arrives via a collect request.',
      },
    ],
  },
  {
    id: 'set-3',
    title: 'Set 3: Utility & Mixed Scams',
    subtitle: '10 questions on power-cut threats, digital arrest & everyday alerts',
    questions: [
      {
        id: 's3-q1',
        sender: '+919812345678',
        channel: 'SMS',
        message: 'Your electricity connection will be disconnected tonight at 9:30 PM. Call +919812345678 immediately to pay pending bill.',
        isScam: true,
        explanation: 'Scam! Utility boards never threaten same-night disconnection from personal mobile numbers. Always check your official utility app.',
      },
      {
        id: 's3-q2',
        sender: '+917788990011',
        channel: 'WhatsApp',
        message: 'CBI Cyber Cell: A parcel with illegal items was found in your name. Stay on video call for "Digital Arrest" or pay ₹50,000 bail.',
        isScam: true,
        explanation: 'Scam! Police and CBI never conduct "digital arrests" over WhatsApp video calls or demand money to settle cases.',
      },
      {
        id: 's3-q3',
        sender: 'VM-BESCOM',
        channel: 'SMS',
        message: 'BESCOM Bill for Account 882190: Rs. 1,420 due by 20-Dec-2026. Pay safely via bescom.karnataka.gov.in or official apps.',
        isScam: false,
        explanation: 'Legitimate bill reminder! Official DLT header, reasonable due date, and directs to the official .gov.in portal.',
      },
      {
        id: 's3-q4',
        sender: 'customs@india-post-fee.top',
        channel: 'Email',
        message: 'Your international parcel is held at customs. Pay ₹49 clearance fee at https://indiapost-pay.top within 24 hours.',
        isScam: true,
        explanation: 'Scam! Small-fee parcel scams steal your card details on lookalike .top phishing pages.',
      },
      {
        id: 's3-q5',
        sender: 'AD-AIRTEL',
        channel: 'SMS',
        message: 'Your Airtel prepaid plan expires in 3 days. Recharge anytime on the Airtel Thanks app.',
        isScam: false,
        explanation: 'Legitimate telecom reminder! Official header, no scary threat, and points to the official app.',
      },
      {
        id: 's3-q6',
        sender: '+919334455667',
        channel: 'WhatsApp',
        message: 'Hey, I met with an accident and my UPI isn’t working. Send ₹8,000 to this friend’s number urgently, I will return tonight!',
        isScam: true,
        explanation: 'Scam! Impersonating a friend/relative in an emergency with a new number is a common social-engineering trick. Always call their real number first.',
      },
      {
        id: 's3-q7',
        sender: 'VM-INCOMT',
        channel: 'SMS',
        message: 'ITR for AY 2026-27 has been processed. Check your official status on incometax.gov.in.',
        isScam: false,
        explanation: 'Legitimate tax update! Official header and points only to the verified .gov.in portal.',
      },
      {
        id: 's3-q8',
        sender: '+919556677889',
        channel: 'SMS',
        message: 'Income Tax Refund of ₹18,450 approved! Click http://it-refund-claim.xyz and enter netbanking details to receive it.',
        isScam: true,
        explanation: 'Scam! Tax refunds are credited automatically to your pre-validated bank account—never claimed via .xyz links.',
      },
      {
        id: 's3-q9',
        sender: 'AX-UIDAIA',
        channel: 'SMS',
        message: 'Your Aadhaar biometrics were unlocked at 14:10 today. If not you, lock immediately on myaadhaar.uidai.gov.in.',
        isScam: false,
        explanation: 'Legitimate security alert! Official header and directs to the official uidai.gov.in domain.',
      },
      {
        id: 's3-q10',
        sender: '+919112233445',
        channel: 'WhatsApp',
        message: 'Your SIM card will be deactivated in 2 hours due to incomplete e-KYC. Click bit.ly/sim-kyc-now immediately.',
        isScam: true,
        explanation: 'Scam! Personal number + 2-hour disconnection threat + shortened URL (bit.ly) is a classic telecom KYC scam.',
      },
    ],
  },
];

export function ScamQuizPanel() {
  const [selectedSetId, setSelectedSetId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('quizSet');
      if (param && QUIZ_SETS.some((s) => s.id === param)) return param;
    }
    return QUIZ_SETS[0].id;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [copiedShare, setCopiedShare] = useState<'quiz' | 'score' | null>(null);

  const activeSet = QUIZ_SETS.find((s) => s.id === selectedSetId) ?? QUIZ_SETS[0];
  const questions = activeSet.questions;
  const total = questions.length;
  const currentQ = questions[currentIndex];
  const userChoice = currentQ ? answers[currentQ.id] : undefined;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const isFinished = answeredCount === total && currentIndex === total - 1 && userChoice !== undefined;
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.isScam ? 1 : 0),
    0
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('quizSet');
      if (param && QUIZ_SETS.some((s) => s.id === param)) {
        document.getElementById('scam-quiz-panel')?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  const handleSelectSet = (setId: string) => {
    setSelectedSetId(setId);
    setCurrentIndex(0);
    setAnswers({});
    setCopiedShare(null);
  };

  const handleAnswer = (choiceIsScam: boolean) => {
    if (userChoice !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: choiceIsScam }));
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setCopiedShare(null);
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('quizSet', activeSet.id);
    url.hash = 'scam-quiz-panel';
    return url.toString();
  };

  const shareContent = async (mode: 'quiz' | 'score') => {
    const shareUrl = buildShareUrl();
    const text =
      mode === 'score'
        ? `I scored ${score}/${total} on the FraudFlare AI Scam Awareness Quiz (${activeSet.title})! Can you spot the scams? Try it:`
        : `Test your scam-spotting skills with the FraudFlare AI 10-Question Scam Quiz (${activeSet.title}):`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'FraudFlare AI — Scam Awareness Quiz',
          text,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      setCopiedShare(mode);
      setTimeout(() => setCopiedShare(null), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section
      id="scam-quiz-panel"
      aria-label="Scam Awareness Quiz"
      className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 shadow-xl"
    >
      {/* Header + Share Quiz Button */}
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-100 m-0">
              Scam Awareness Quiz — Spot the Scam
            </h3>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              10 real-world scenarios per set. Test yourself and share the challenge with friends.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => shareContent('quiz')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer shrink-0"
        >
          {copiedShare === 'quiz' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedShare === 'quiz' ? 'Quiz Link Copied!' : 'Share Quiz'}</span>
        </button>
      </div>

      {/* Quiz Set Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
        {QUIZ_SETS.map((set) => {
          const active = set.id === activeSet.id;
          return (
            <button
              key={set.id}
              type="button"
              onClick={() => handleSelectSet(set.id)}
              className={`text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <p className="text-xs font-bold m-0">{set.title}</p>
              <p className="text-[11px] text-slate-400 m-0 mt-0.5">{set.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1.5">
          <span>
            Question {currentIndex + 1} of {total}
          </span>
          <span>
            Score: <strong className="text-cyan-300">{score}</strong> / {answeredCount}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 flex-wrap mb-3 text-xs font-mono">
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
            Channel: {currentQ.channel}
          </span>
          <span className="text-cyan-300 break-all">
            From: {currentQ.sender}
          </span>
        </div>

        <p className="text-sm sm:text-base text-slate-100 font-medium leading-relaxed mb-4 break-words">
          &ldquo;{currentQ.message}&rdquo;
        </p>

        {/* Answer Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          <button
            type="button"
            disabled={userChoice !== undefined}
            onClick={() => handleAnswer(true)}
            className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all cursor-pointer disabled:cursor-default ${
              userChoice === undefined
                ? 'bg-rose-500/10 border-rose-500/35 text-rose-300 hover:bg-rose-500/20'
                : currentQ.isScam
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : userChoice === true
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            🚨 Scam
          </button>

          <button
            type="button"
            disabled={userChoice !== undefined}
            onClick={() => handleAnswer(false)}
            className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all cursor-pointer disabled:cursor-default ${
              userChoice === undefined
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20'
                : !currentQ.isScam
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : userChoice === false
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            ✅ Not a Scam (Legitimate)
          </button>
        </div>

        {/* Immediate Feedback */}
        {userChoice !== undefined && (
          <div
            className={`rounded-xl border p-3.5 mb-3 ${
              userChoice === currentQ.isScam
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm mb-1">
              {userChoice === currentQ.isScam ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Not quite — this is {currentQ.isScam ? 'a SCAM' : 'LEGITIMATE'}.</span>
                </>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-200 m-0 leading-relaxed">
              {currentQ.explanation}
            </p>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer py-1.5 px-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart Set
          </button>

          {userChoice !== undefined && currentIndex < total - 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer transition-colors"
            >
              <span>Next Question</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Final Results Banner */}
      {isFinished && (
        <div className="mt-4 rounded-xl bg-slate-950/90 border border-cyan-500/30 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-extrabold text-slate-100 m-0">
                Quiz Complete: {score} / {total} Correct!
              </p>
              <p className="text-xs text-slate-400 m-0 mt-0.5">
                {score >= 8
                  ? 'Sharp instincts! Challenge your friends to beat your score.'
                  : 'Good practice! Review the tactics above and share with friends.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => shareContent('score')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white cursor-pointer shrink-0"
          >
            {copiedShare === 'score' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedShare === 'score' ? 'Score & Link Copied!' : 'Share Score with Friends'}</span>
          </button>
        </div>
      )}
    </section>
  );
}

export default ScamQuizPanel;
