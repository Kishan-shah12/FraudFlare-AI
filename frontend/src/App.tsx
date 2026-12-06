// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  App  —  Detect. Explain. Defend.
//  AI-Powered Digital Scam Detection & Prevention Dashboard
// ────────────────────────────────────────────────────────────

import './index.css';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Shield, FileText, Settings, Activity, Radio, LifeBuoy, Dna, Sun, Moon, HelpCircle, BookOpen } from 'lucide-react';
import { Sidebar, SidebarBody, SidebarLink, type Links } from './components/ui/sidebar';
import { BentoGrid, BentoGridItem } from './components/ui/bento-grid';
import { getUiTreatment, checkBackendHealth } from './lib/api';
import type { ScanResponse, Language } from './lib/types';

import { ScannerInput }      from './components/ScannerInput';
import { RiskGauge }         from './components/RiskGauge';
import { AuditTrailDrawer }  from './components/AuditTrailDrawer';
import { InterceptionModal } from './components/InterceptionModal';
import { BeforeYouActCard }  from './components/BeforeYouActCard';
import { ScamDnaPanel }      from './components/ScamDnaPanel';
import { VictimRescuePanel } from './components/VictimRescuePanel';
import { ScamQuizPanel }     from './components/ScamQuizPanel';
import { FaqPanel }          from './components/FaqPanel';
import { LandingPage }       from './components/landing/LandingPage';

const SUPPORTED_CATEGORIES = [
  'SMS & WhatsApp Scams',
  'Suspicious Emails & URLs',
  'Fake Job & Investment Offers',
  'Bank & Utility Impersonation',
  'UPI / Payment & QR Scams',
  'OTP & Credential Harvesting',
];

// ── Component ─────────────────────────────────────────────────

export default function App() {
  // ── Page routing (defaults to dashboard; ?page=landing for marketing overview) ──
  const [currentPage, setCurrentPage] = useState<'landing' | 'dashboard'>(() => {
    const page = new URLSearchParams(window.location.search).get('page');
    return page === 'landing' ? 'landing' : 'dashboard';
  });

  useEffect(() => {
    const onPopState = () => {
      const page = new URLSearchParams(window.location.search).get('page');
      setCurrentPage(page === 'dashboard' ? 'dashboard' : 'landing');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (page: 'landing' | 'dashboard') => {
    setCurrentPage(page);
    const url = new URL(window.location.href);
    url.searchParams.set('page', page);
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (currentPage === 'landing') {
    return <LandingPage onNavigateToDashboard={() => navigateTo('dashboard')} />;
  }

  return <DashboardView onNavigateToLanding={() => navigateTo('landing')} />;
}

// ── Dashboard Component ───────────────────────────────────────
function DashboardView({ onNavigateToLanding }: { onNavigateToLanding?: () => void }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'threat-intel' | 'audit-logs' | 'settings'>('dashboard');

  const [result,     setResult]     = useState<ScanResponse | null>(null);
  const [scanSource, setScanSource] = useState<'LIVE_BACKEND' | 'SIMULATED_DEMO' | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [isLoading,  setIsLoading]  = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [showModal,  setShowModal]  = useState(false);
  const [scanCount,  setScanCount]  = useState(0);
  const [lang,       setLang]       = useState<Language>('en');
  const [theme,      setTheme]      = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('fraudflare_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('fraudflare_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.title = 'FraudFlare AI — Detect. Explain. Defend.';
    checkBackendHealth().then((h) => setBackendOnline(h.online));
  }, []);

  const treatment = result ? getUiTreatment(result.risk_tier, result.action_required) : null;

  // ── Bilingual helpers ──────────────────────────────────────

  const resolveVerdict = (r: ScanResponse): string =>
    (lang === 'hi' && r.verdict_hi) ? r.verdict_hi : r.verdict;

  const resolveRecommendation = (r: ScanResponse): string =>
    (lang === 'hi' && r.recommendation_hi) ? r.recommendation_hi : r.recommendation;

  // ── Scan handlers ─────────────────────────────────────────

  const handleScanStart = () => {
    setError(null);
    setIsLoading(true);
  };

  const handleScanComplete = (r: ScanResponse, source: 'LIVE_BACKEND' | 'SIMULATED_DEMO') => {
    setResult(r);
    setScanSource(source);
    setError(null);
    setIsLoading(false);
    if (source === 'LIVE_BACKEND') {
      setBackendOnline(true);
      setScanCount(n => n + 1);
    }
    const t = getUiTreatment(r.risk_tier, r.action_required);
    if (t.showModal) setShowModal(true);
  };

  const handleScanError = (err: Error) => {
    setError(err.message);
    setIsLoading(false);
    setBackendOnline(false);
  };

  const handleAbort = () => { setShowModal(false); };
  const handleProceed = () => { setShowModal(false); };

  // ── Sidebar Navigation Links ──────────────────────────────

  const links: Links[] = [
    {
      label: "Scam DNA",
      href: "#scam-dna-panel",
      icon: <Dna className="size-5 shrink-0" />,
      active: activeTab === 'threat-intel',
      onClick: () => {
        setActiveTab('threat-intel');
        document.getElementById('scam-dna-panel')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "Victim Rescue",
      href: "#victim-rescue-panel",
      icon: <LifeBuoy className="size-5 shrink-0" />,
      active: false,
      onClick: () => {
        document.getElementById('victim-rescue-panel')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "Scam Quiz",
      href: "#scam-quiz-panel",
      icon: <HelpCircle className="size-5 shrink-0" />,
      active: false,
      onClick: () => {
        document.getElementById('scam-quiz-panel')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "FAQ",
      href: "#faq-panel",
      icon: <BookOpen className="size-5 shrink-0" />,
      active: false,
      onClick: () => {
        document.getElementById('faq-panel')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "Overview",
      href: "?page=landing",
      icon: <Radio className="size-5 shrink-0 text-blue-400" />,
      active: false,
      onClick: () => {
        onNavigateToLanding?.();
      },
    },
    {
      label: "Dashboard",
      href: "#dashboard",
      icon: <LayoutDashboard className="size-5 shrink-0" />,
      active: activeTab === 'dashboard',
      onClick: () => {
        setActiveTab('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      label: "Threat Intel",
      href: "#threat-intel",
      icon: <Shield className="size-5 shrink-0" />,
      active: activeTab === 'threat-intel',
      onClick: () => {
        setActiveTab('threat-intel');
        document.getElementById('threat-intel')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "Audit Logs",
      href: "#audit-logs",
      icon: <FileText className="size-5 shrink-0" />,
      active: activeTab === 'audit-logs',
      onClick: () => {
        setActiveTab('audit-logs');
        document.getElementById('audit-feed-toggle')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      label: "Settings",
      href: "#settings",
      icon: <Settings className="size-5 shrink-0" />,
      active: activeTab === 'settings',
      onClick: () => {
        setActiveTab('settings');
        setLang(l => (l === 'en' ? 'hi' : 'en'));
      },
    },
  ];

  // ── Layout ────────────────────────────────────────────────

  return (
    <div className={`flex flex-col md:flex-row w-full min-h-screen overflow-x-hidden font-sans transition-colors duration-200 ${
      theme === 'light' ? 'fraudflare-light bg-slate-50 text-slate-900' : 'bg-black text-zinc-100'
    }`}>
      {/* ── Aceternity Sidebar ── */}
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Logo in Sidebar */}
            <div className="flex items-center gap-3 px-1 py-1">
              <div className="size-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center p-1 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.15)]">
                <img src="/favicon.svg" alt="FraudFlare AI" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col whitespace-pre overflow-hidden">
                <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-zinc-200 bg-clip-text text-transparent font-sans">
                  FraudFlare AI
                </span>
                <span className="text-[10px] text-zinc-500 font-mono tracking-wider -mt-0.5">
                  Detect. Explain. Defend.
                </span>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>

          {/* Sidebar bottom indicator */}
          <div className="border-t border-white/[0.06] pt-4">
            <SidebarLink
              link={{
                label: "FraudFlare AI",
                href: "#",
                icon: (
                  <div className="size-6 rounded-full bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-[10px] font-mono font-bold text-cyan-400">
                    FF
                  </div>
                ),
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>

      {/* ── Main Content Area — Cryptgen Pitch-Black ── */}
      <div className="flex-1 flex flex-col min-w-0 bg-black relative min-h-screen">
        {/* ── Aceternity Pure CSS Grid Background ── */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Grid lines */}
          <div className="absolute inset-0 bg-black bg-grid-white" />
          {/* Radial Gradient Mask — fading to edges */}
          <div className="absolute inset-0 bg-black [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        </div>

        {/* Ambient background glow — very subtle on pitch black */}
        <div
          aria-hidden
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-72 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse at 50% 0%, rgba(0, 240, 255, 0.06) 0%, transparent 70%)',
          }}
        />

        {/* ── Main Content wrapper (z-10 over grid) ── */}
        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          {/* ── Top Bar ── */}
          <nav
            className="sm:sticky sm:top-0 z-30 flex max-sm:flex-col max-sm:items-start max-sm:h-auto max-sm:py-2.5 max-sm:gap-2 sm:flex-row items-center justify-between px-3.5 sm:px-8 sm:h-[64px] bg-black/80 backdrop-blur-md border-b border-white/[0.06] mobile-header-stack"
          >
            {/* Header left */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="text-sm sm:text-base font-bold text-zinc-100 tracking-tight leading-snug">
                  {lang === 'hi' ? 'FraudFlare AI — डिजिटल स्कैम सुरक्षा' : 'FraudFlare AI — Detect. Explain. Defend.'}
                </span>
                {scanSource === 'LIVE_BACKEND' && (
                  <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 whitespace-nowrap">
                    LIVE BACKEND
                  </span>
                )}
                {scanSource === 'SIMULATED_DEMO' && (
                  <span className="text-[10px] font-mono text-amber-300 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 whitespace-nowrap">
                    SIMULATED DEMO
                  </span>
                )}
              </div>
            </div>

            {/* Header right — theme toggle + lang toggle + scan counter + status */}
            <div className="flex items-center gap-2 sm:gap-3 max-sm:w-full max-sm:justify-start flex-wrap">
              {/* Light / Dark Mode Toggle */}
              <button
                id="theme-toggle-btn"
                type="button"
                onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 text-xs font-semibold font-sans border ${
                  theme === 'light'
                    ? 'text-slate-700 bg-white border-slate-300 hover:bg-slate-100 shadow-xs'
                    : 'text-amber-300 bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/20'
                }`}
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? (lang === 'hi' ? 'लाइट' : 'Light') : (lang === 'hi' ? 'डार्क' : 'Dark')}</span>
              </button>

              {/* Language Toggle */}
              <button
                id="lang-toggle-btn"
                type="button"
                onClick={() => setLang(prev => prev === 'en' ? 'hi' : 'en')}
                aria-label={`Switch language to ${lang === 'en' ? 'Hindi' : 'English'}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 text-xs font-semibold font-sans text-cyan-400 bg-cyan-500/10 border border-cyan-500/25 hover:bg-cyan-500/20 shadow-[0_0_10px_rgba(0,240,255,0.08)]"
              >
                {lang === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
              </button>

              {scanCount > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-950 border border-white/[0.08]">
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {lang === 'hi' ? 'स्कैन:' : 'Scans:'}
                  </span>
                  <span className="text-xs font-bold text-cyan-400 font-mono">
                    {scanCount}
                  </span>
                </div>
              )}

              {/* Current tier pill */}
              {treatment && (
                <div
                  className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wider font-mono border transition-all duration-300"
                  style={{
                    color: treatment.accentColor,
                    background: `${treatment.accentColor}10`,
                    borderColor: `${treatment.accentColor}25`,
                  }}
                >
                  {treatment.label}
                </div>
              )}

              {/* Status dot */}
              <div
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  isLoading
                    ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse'
                    : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                }`}
                aria-hidden
              />
            </div>
          </nav>

          {/* ── Page body ── */}
          <main className="max-w-[1280px] w-full mx-auto px-3.5 sm:px-6 pt-5 sm:pt-8 pb-16 sm:pb-20 relative z-10 flex-1">
            {/* Hero tag line */}
            <div className="text-center mb-6 sm:mb-8">
              <p className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full text-xs mb-3 font-mono font-semibold tracking-wide text-cyan-400 bg-cyan-500/8 border border-cyan-500/20">
                <span aria-hidden>▸</span>
                {lang === 'hi' ? 'AI-संचालित डिजिटल स्कैम पहचान और रोकथाम' : 'FraudFlare AI · Detect. Explain. Defend.'}
              </p>
              <h1 className="text-2xl sm:text-[clamp(24px,4.5vw,40px)] font-extrabold mb-2.5 leading-[1.2] sm:leading-[1.15] tracking-tight bg-gradient-to-r from-slate-100 via-cyan-200 to-slate-400 bg-clip-text text-transparent font-sans">
                {lang === 'hi' ? <>डिजिटल स्कैम पहचानें,<br />समझें और सुरक्षित रहें</> : <>AI-Powered Digital Scam<br />Detection &amp; Prevention</>}
              </h1>
              <p className="text-sm mx-auto max-w-[640px] text-slate-400 font-sans leading-relaxed px-1 sm:px-0">
                {lang === 'hi'
                  ? 'संदिग्ध संदेश, फर्जी लिंक, प्रतिरूपण, नकली नौकरी/निवेश ऑफ़र और सोशल-इंजीनियरिंग हमलों की पहचान करें।'
                  : 'Identifies suspicious messages, fraudulent URLs, impersonation, fake offers, phishing attempts and social-engineering attacks — explains the evidence and guides safer decisions.'}
              </p>
            </div>

            <BentoGrid className="md:grid-cols-3 md:auto-rows-[minmax(180px,auto)] gap-4">

              {/* ── Primary: Scanner Input — spans 2 cols, 2 rows ── */}
              <BentoGridItem
                className="md:col-span-2 md:row-span-2"
              >
                <ScannerInput
                  onScanStart={handleScanStart}
                  onScanComplete={handleScanComplete}
                  onScanError={handleScanError}
                  backendOnline={backendOnline}
                  disabled={isLoading || showModal}
                />
              </BentoGridItem>

              {/* ── Agent Pipeline Status — top right (honest real status) ── */}
              <BentoGridItem
                className="md:col-span-1 md:row-span-1"
                icon={
                  <div className="size-8 rounded-lg bg-emerald-500/8 border border-emerald-500/20 flex items-center justify-center">
                    <Activity className="size-4 text-emerald-400" />
                  </div>
                }
                title={
                  <div className="flex items-center gap-2">
                    <span>{lang === 'hi' ? 'एजेंट स्थिति' : 'Agent Pipeline'}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold border ${
                      backendOnline === true
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : backendOnline === false
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}>
                      {backendOnline === true ? 'LIVE' : backendOnline === false ? 'OFFLINE' : 'CHECKING'}
                    </span>
                  </div>
                }
                description={lang === 'hi' ? 'URL · प्रेषक · इरादा विश्लेषण' : 'Parallel intelligence agents'}
              >
                <div className="mt-4 space-y-2.5">
                  {[
                    {
                      name: 'URL Intelligence',
                      status: result ? (result.audit_trail.url_analysis.status === 'SKIPPED' ? 'NOT ANALYSED' : result.audit_trail.url_analysis.status) : (backendOnline ? 'READY' : 'OFFLINE'),
                    },
                    {
                      name: 'Sender Intelligence',
                      status: result ? (result.audit_trail.sender_analysis.status === 'SKIPPED' ? 'NOT ANALYSED' : result.audit_trail.sender_analysis.status) : (backendOnline ? 'READY' : 'OFFLINE'),
                    },
                    {
                      name: 'Intent Intelligence',
                      status: result ? (result.audit_trail.intent_analysis.status === 'SKIPPED' ? 'NOT ANALYSED' : result.audit_trail.intent_analysis.status) : (backendOnline ? 'READY' : 'OFFLINE'),
                    },
                  ].map((agent) => (
                    <div key={agent.name} className="flex items-center justify-between py-1 border-b border-white/[0.04] last:border-0">
                      <span className="text-[11px] text-zinc-300 font-mono">{agent.name}</span>
                      <span className={`text-[10px] font-mono font-semibold ${
                        agent.status === 'SUCCESS' || agent.status === 'READY'
                          ? 'text-emerald-400'
                          : agent.status === 'NOT ANALYSED'
                            ? 'text-zinc-400'
                            : 'text-rose-400'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                  ))}
                </div>
              </BentoGridItem>

              {/* ── Supported Scam Categories — middle right ── */}
              <BentoGridItem
                id="threat-intel"
                className="md:col-span-1 md:row-span-1"
                icon={
                  <div className="size-8 rounded-lg bg-cyan-500/8 border border-cyan-500/20 flex items-center justify-center">
                    <Shield className="size-4 text-cyan-400" />
                  </div>
                }
                title={lang === 'hi' ? 'समर्थित श्रेणियां' : 'Protected Vectors'}
                description={lang === 'hi' ? '10 डिजिटल धोखाधड़ी श्रेणियां' : 'Scam categories covered'}
              >
                <ul className="mt-3 space-y-1.5 m-0 p-0 list-none">
                  {SUPPORTED_CATEGORIES.map((cat) => (
                    <li key={cat} className="text-[11px] text-slate-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span>{cat}</span>
                    </li>
                  ))}
                </ul>
              </BentoGridItem>

              {/* ── Loading skeleton ── */}
              {isLoading && !result && (
                <BentoGridItem className="md:col-span-2">
                  <div className="flex flex-col gap-3.5">
                    {[1, 2, 3].map(i => (
                      <div
                        key={i}
                        className={`h-4 rounded-full bg-white/[0.04] animate-pulse ${i === 3 ? 'w-3/5' : 'w-full'}`}
                        aria-hidden
                      />
                    ))}
                  </div>
                </BentoGridItem>
              )}

              {/* ── Error banner ── */}
              {error && (
                <BentoGridItem className="md:col-span-3 !border-rose-500/20">
                  <div role="alert" className="flex items-center gap-2 text-xs sm:text-[13px] font-mono text-rose-400">
                    <span aria-hidden>⚠</span> {error}
                  </div>
                </BentoGridItem>
              )}

              {/* ── HIGH_RISK inline warning card ── */}
              {result && result.risk_tier === 'HIGH_RISK' && (
                <BentoGridItem className="md:col-span-2 !border-orange-500/20 !bg-orange-500/[0.03]">
                  <div role="alert">
                    {/* Header row */}
                    <div className="flex items-center justify-between mb-3.5 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl text-xl flex items-center justify-center bg-orange-500/10 border border-orange-500/30 text-orange-400"
                          aria-hidden
                        >
                          ⚠️
                        </div>
                        <div>
                          <p className="text-sm sm:text-[15px] font-extrabold text-zinc-100 font-sans m-0">
                            {lang === 'hi' ? 'उच्च जोखिम का पता चला' : 'HIGH RISK DETECTED'}
                          </p>
                          <p className="text-[11px] text-zinc-500 font-mono m-0">
                            {lang === 'hi' ? 'स्कोर' : 'Score'}: {result.overall_risk_score}/100 · {result.processing_time_ms.toFixed(0)}ms
                          </p>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full text-[11px] font-extrabold font-mono tracking-wider text-orange-400 bg-orange-500/8 border border-orange-500/25 shadow-[0_0_12px_rgba(249,115,22,0.1)]">
                        HIGH RISK
                      </div>
                    </div>

                    {/* Recommendation */}
                    <div className="p-3 sm:p-3.5 rounded-xl mb-3.5 bg-orange-500/[0.04] border border-orange-500/15">
                      <p className="text-xs sm:text-[13px] leading-relaxed font-medium text-zinc-200 font-sans m-0">
                        {resolveRecommendation(result)}
                      </p>
                    </div>

                    {/* Verdict */}
                    <p className="text-xs p-2.5 sm:p-3 rounded-xl leading-relaxed text-zinc-400 font-mono bg-black/40 border border-white/[0.05] m-0">
                      <span className="text-zinc-600">{lang === 'hi' ? 'फैसला: ' : 'verdict: '}</span>
                      {resolveVerdict(result)}
                    </p>
                  </div>
                </BentoGridItem>
              )}

              {/* ── Risk Gauge — shows when result exists ── */}
              {result && (
                <BentoGridItem className="md:col-span-1 md:row-span-2 hidden sm:block">
                  <RiskGauge result={result} isLoading={isLoading} />
                </BentoGridItem>
              )}

              {/* ── Audit Trail & Live Feed — spans 2 cols ── */}
              <BentoGridItem className={result ? "md:col-span-2" : "md:col-span-3"}>
                <AuditTrailDrawer
                  auditTrail={result ? result.audit_trail : null}
                  recommendation={result ? resolveRecommendation(result) : undefined}
                  processingTimeMs={result ? result.processing_time_ms : undefined}
                  lang={lang}
                />
              </BentoGridItem>

            </BentoGrid>

            {/* ── Before You Act & Scam DNA (shown when result exists) ── */}
            {result && (
              <div className="mt-6 space-y-6">
                <BeforeYouActCard
                  result={result}
                  verdictText={resolveVerdict(result)}
                  recommendationText={resolveRecommendation(result)}
                />
                <ScamDnaPanel scamDna={result.scam_dna} />
              </div>
            )}

            {/* ── Victim Rescue Guidance (always accessible) ── */}
            <div className="mt-6">
              <VictimRescuePanel scanResult={result} />
            </div>

            {/* ── Scam Awareness Quiz (10-question sets + Share) ── */}
            <div className="mt-6">
              <ScamQuizPanel />
            </div>

            {/* ── FAQ Section ── */}
            <div className="mt-6">
              <FaqPanel />
            </div>

            {/* Mobile Risk Gauge — clean full-width fit without shrink clipping */}
            {result && (
              <div className="block sm:hidden mt-4 w-full max-w-sm mx-auto">
                <RiskGauge result={result} isLoading={isLoading} />
              </div>
            )}

            {/* ── Empty state ── */}
            {!result && !isLoading && !error && (
              <div className="mt-8 sm:mt-10 text-center flex flex-col items-center gap-3">
                <div className="size-14 rounded-2xl flex items-center justify-center text-2xl bg-cyan-500/5 border border-white/[0.06]">
                  🔍
                </div>
                <p className="text-xs sm:text-sm max-w-md text-zinc-400 font-sans m-0 leading-relaxed">
                  {lang === 'hi'
                    ? 'स्कैनिंग शुरू करने के लिए ऊपर एक उदाहरण चुनें या अपना संदेश पेस्ट करें।'
                    : 'Select an example scenario or paste any suspicious message, URL, or payment prompt above to run a live scan.'}
                </p>
              </div>
            )}
          </main>

          {/* ── Footer ── */}
          <footer className="flex items-center justify-between flex-wrap gap-2 px-4 sm:px-8 py-4 bg-black border-t border-white/[0.06] mt-auto">
            <span className="text-[11px] text-zinc-500 font-mono">
              FraudFlare AI · Detect. Explain. Defend.
            </span>
            <span className="text-[11px] text-zinc-500 font-mono">
              Advisory safety tool — low risk does not guarantee legitimacy.
            </span>
          </footer>
        </div>
      </div>

      {/* ── Interception Modal ── */}
      {showModal && result && (
        <InterceptionModal
          result={result}
          lang={lang}
          onAbort={handleAbort}
          onProceedAnyway={handleProceed}
        />
      )}
    </div>
  );
}
