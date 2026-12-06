// ─────────────────────────────────────────────────────────────
//  FraudFlare AI Enterprise Landing · Pricing & Earning Model
//  3-tier SaaS & API model: Community Free, Pro / Team, Enterprise
// ─────────────────────────────────────────────────────────────
import { Check, Minus } from 'lucide-react';

export function Pricing() {
  return (
    <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto">

      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-16">
        <div className="text-xs font-mono-code uppercase tracking-wider text-blue-600 font-semibold mb-2">
          Sustainable Earning Model
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Free for citizens. Scalable for teams &amp; enterprises.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600">
          Every plan includes FraudFlare AI multi-agent detection, Scam DNA explainability, and Victim Rescue guidance.
        </p>
      </div>

      {/* 3 Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">

        {/* Tier 1: Community Free */}
        <div className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-colors">
          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-slate-500 font-semibold mb-2">
              Individuals &amp; Citizens
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Community</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Always free personal protection against SMS, WhatsApp, email, and UPI scams.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900">₹0</span>
              <span className="text-slate-500 text-sm font-medium">/ month</span>
            </div>

            <ul className="mt-8 space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Multi-agent URL, Sender &amp; Intent scan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Scam DNA psychological breakdown</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Before You Act &amp; Victim Rescue guide</span>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Minus className="w-4 h-4 text-slate-300 shrink-0" />
                <span>High-volume webhook API</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <a
              href="?page=dashboard"
              className="block w-full text-center py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium text-sm transition-colors cursor-pointer"
            >
              Launch Free Scanner
            </a>
          </div>
        </div>

        {/* Tier 2: Pro / Business API */}
        <div className="rounded-2xl bg-[#0B1120] text-white p-7 sm:p-8 flex flex-col justify-between shadow-xl relative border border-slate-700/80 -my-2 lg:-my-4">

          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white font-mono-code text-[11px] font-semibold tracking-wider uppercase shadow-md whitespace-nowrap">
            Core Revenue · SaaS &amp; API
          </div>

          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-blue-400 font-semibold mb-2">
              Fintechs, Startups &amp; Teams
            </div>
            <h3 className="text-2xl font-bold text-white">FraudFlare Pro</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-400">
              API &amp; webhook integration for payment apps, messaging bots, and support teams.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-white">₹1,499</span>
              <span className="text-slate-400 text-sm font-medium">/ month</span>
            </div>

            <ul className="mt-8 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>50,000 REST API &amp; webhook scans / mo</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Priority LLM intent &amp; Scam DNA scoring</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Persistent PostgreSQL audit trail</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Custom brand &amp; TRAI DLT allowlists</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Bilingual (EN / HI) warning payloads</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800">
            <a
              href="?page=dashboard"
              className="block w-full text-center py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all shadow-md cursor-pointer"
            >
              Try Pro API in Dashboard
            </a>
          </div>
        </div>

        {/* Tier 3: FraudFlare Enterprise */}
        <div className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-colors">
          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-slate-500 font-semibold mb-2">
              Banks, Telecoms &amp; Platforms
            </div>
            <h3 className="text-2xl font-bold text-slate-900">FraudFlare Enterprise</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Dedicated deployment, custom threat intelligence feeds, and enterprise licensing.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900">Custom</span>
              <span className="text-slate-500 text-sm font-medium">annual license</span>
            </div>

            <ul className="mt-8 space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Dedicated VPC / on-premise deployment</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Usage-based enterprise API licensing</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>SIEM &amp; SOC webhook integration</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Custom domain &amp; sender watchlists</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <a
              href="https://github.com/Kishan-shah12/FraudFlare-AI"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-colors cursor-pointer"
            >
              View FraudFlare AI Enterprise
            </a>
          </div>
        </div>

      </div>

      {/* Honest positioning footer */}
      <div className="mt-12 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-6">
        <span>Zero-PII Audit Masking</span>
        <span>•</span>
        <span>Bilingual EN / HI</span>
        <span>•</span>
        <span>Explainable Scam DNA</span>
        <span>•</span>
        <span>Open-Source Core (MIT)</span>
      </div>

    </section>
  );
}
