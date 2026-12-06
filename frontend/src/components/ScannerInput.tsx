// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  ScannerInput Component
//  Supports SMS, WhatsApp, Email, URLs, Jobs, Investments,
//  Bank Impersonation, UPI/Payment Scams, OTP Harvesting.
// ────────────────────────────────────────────────────────────

import { useState, useRef, useCallback, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { GooeyInput } from "@/components/ui/gooey-input";
import { StatefulButton } from "@/components/ui/stateful-button";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { scanMessage, getSimulatedDemoResponse } from '../lib/api';
import type { ScanResponse, ScanRequest, Channel } from '../lib/types';

// ── Example Scenarios (Judge Demo Presets) ───────────────────

interface Preset {
  id: string;
  label: string;
  icon: string;
  payload: ScanRequest;
}

const PRESETS: Preset[] = [
  {
    id: 'bank-kyc',
    label: 'Fake Bank KYC',
    icon: '🏦',
    payload: {
      content: 'Your SBI account will be suspended today. Complete your KYC immediately. Share the OTP at https://sbi-kyc-verify.top.',
      sender: '+919876543210',
      channel: 'sms',
    },
  },
  {
    id: 'fake-job',
    label: 'Fake Job Offer',
    icon: '💼',
    payload: {
      content: 'Earn ₹5,000 per day from home. Pay ₹999 registration fees immediately to secure your guaranteed job.',
      sender: '+919822334455',
      channel: 'whatsapp',
    },
  },
  {
    id: 'electricity-threat',
    label: 'Electricity Threat',
    icon: '⚡',
    payload: {
      content: 'Your electricity connection will be disconnected tonight. Call this personal mobile number immediately to pay the pending bill.',
      sender: '+919812345678',
      channel: 'sms',
    },
  },
  {
    id: 'normal-tx',
    label: 'Normal Notification',
    icon: '✅',
    payload: {
      content: 'Your order #4821 has been shipped via BlueDart and will arrive tomorrow. Track your shipment inside the official app.',
      sender: 'VM-BLUDRT',
      channel: 'sms',
    },
  },
];

// ── Auto-Detection Logic ──────────────────────────────────────

const URL_REGEX = /https?:\/\//i;
const UPI_REGEX = /\b[\w.\-]+@[a-zA-Z]{2,}\b/;

function detectInputType(text: string): string {
  if (URL_REGEX.test(text)) {
    return '🌐 Contains URL';
  }
  if (UPI_REGEX.test(text)) {
    return '💳 Contains UPI / Email Handle';
  }
  return '💬 Text / Message';
}

// ── Props ─────────────────────────────────────────────────────

export interface ScannerInputProps {
  onScanComplete: (result: ScanResponse, source: 'LIVE_BACKEND' | 'SIMULATED_DEMO') => void;
  onScanStart?: () => void;
  onScanError?: (err: Error) => void;
  backendOnline?: boolean | null;
  disabled?: boolean;
}

// ── Component ─────────────────────────────────────────────────

export function ScannerInput({
  onScanComplete,
  onScanStart,
  onScanError,
  backendOnline = null,
  disabled = false,
}: ScannerInputProps) {
  const [content, setContent] = useState('');
  const [sender, setSender] = useState('');
  const [channel, setChannel] = useState<Channel>('sms');
  const [isLoading, setIsLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const MAX = 8000;
  const charFrac = content.length / MAX;
  const charColor = charFrac > 0.9 ? '#FF3366' : charFrac > 0.75 ? '#FF6B00' : '#94A3B8';

  const detectedBadge = useMemo(() => detectInputType(content), [content]);
  const hasUpiId = useMemo(() => UPI_REGEX.test(content), [content]);
  const upiMatch = useMemo(() => {
    const match = content.match(UPI_REGEX);
    return match ? match[0] : null;
  }, [content]);

  const loadPreset = useCallback((preset: Preset) => {
    setContent(preset.payload.content);
    setSender(preset.payload.sender ?? '');
    setChannel(preset.payload.channel ?? 'sms');
    setActivePreset(preset.id);
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isLoading || disabled) return;
    setIsLoading(true);
    onScanStart?.();
    try {
      const result = await scanMessage({
        content: content.trim(),
        sender: sender.trim() || undefined,
        channel,
      });
      onScanComplete(result, 'LIVE_BACKEND');
    } catch (err) {
      onScanError?.(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulatedDemo = () => {
    const demo = getSimulatedDemoResponse('sbi_kyc');
    setContent('Your SBI account will be suspended today. Complete your KYC immediately. Share the OTP at https://sbi-kyc-verify.top.');
    setSender('+919876543210');
    setChannel('sms');
    setActivePreset('bank-kyc');
    onScanComplete(demo, 'SIMULATED_DEMO');
  };

  const handleClear = () => {
    setContent('');
    setSender('');
    setActivePreset(null);
    textareaRef.current?.focus();
  };

  const isDisabled = disabled || isLoading;

  return (
    <div className="relative">
      <GlowingEffect spread={40} glowColor="rgba(0, 240, 255, 0.22)">
        <form
          id="scanner-form"
          onSubmit={handleSubmit}
          aria-label="FraudFlare AI scam scanner"
          className="relative z-[1] flex flex-col gap-4 sm:gap-5 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-slate-900/85 backdrop-blur-md border border-slate-800 shadow-2xl transition-colors duration-300"
        >
          {/* ── Header ────────────────────────────────────────── */}
          <div className="flex max-sm:flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex items-center justify-center shrink-0 w-10 h-10 rounded-xl p-1.5 bg-cyan-500/10 border border-cyan-500/25"
                aria-hidden
              >
                <img src="/favicon.svg" alt="" className="w-full h-full object-contain" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-100 m-0 tracking-tight">
                  FraudFlare AI Scanner
                </h2>
                <p className="text-xs text-slate-400 m-0">
                  Analyze SMS, WhatsApp, emails, URLs, job/investment offers &amp; UPI prompts
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {backendOnline === true && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25">
                  <span aria-hidden className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold text-emerald-400 tracking-wide font-mono">LIVE BACKEND</span>
                </div>
              )}
              {backendOnline === false && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25">
                  <span aria-hidden className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="text-[11px] font-bold text-rose-400 tracking-wide font-mono">BACKEND OFFLINE</span>
                </div>
              )}
              {backendOnline === null && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
                  <span className="text-[11px] font-mono text-slate-400">CHECKING API…</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Example Scenario Buttons ──────────────────────── */}
          <div>
            <p className="text-[11px] mb-2 text-slate-400 uppercase font-bold tracking-wider">
              Example Scenarios
            </p>
            <div role="group" aria-label="Example scam scenarios" className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const active = activePreset === p.id;
                return (
                  <Button
                    key={p.id}
                    id={`preset-${p.id}`}
                    type="button"
                    variant={active ? "default" : "secondary"}
                    size="sm"
                    onClick={() => loadPreset(p)}
                    disabled={isDisabled}
                    className={`text-xs transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/50'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
                    }`}
                  >
                    <span aria-hidden className="mr-1.5">{p.icon}</span>{p.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* ── Optional Sender & Channel Row ─────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="scanner-sender" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                Sender (Optional — Phone, DLT Header, or Email)
              </label>
              <input
                id="scanner-sender"
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                disabled={isDisabled}
                placeholder="e.g. +919876543210, VM-SBIINB, or support@domain.com"
                className="w-full px-3.5 py-2.5 sm:py-2 rounded-lg bg-slate-950/70 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
              />
            </div>

            <div>
              <label htmlFor="scanner-channel" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                Channel
              </label>
              <select
                id="scanner-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value as Channel)}
                disabled={isDisabled}
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg bg-slate-950/70 border border-slate-700/80 text-sm text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
              >
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="web_url">URL / Website</option>
                <option value="upi_handle">UPI / Payment</option>
                <option value="qr_payment">QR Payment</option>
              </select>
            </div>
          </div>

          {/* ── Message Content Input ─────────────────────────── */}
          <div>
            <label htmlFor="scanner-msg" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
              Suspicious Message or URL <span className="text-rose-500">*</span>
            </label>

            <GooeyInput
              id="scanner-msg"
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value.slice(0, MAX));
                setActivePreset(null);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={isDisabled}
              required
              rows={4}
              placeholder="Paste the suspicious SMS, WhatsApp message, email, fake job/investment offer, URL, or UPI prompt here…"
              containerClassName={focused ? 'ring-1 ring-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.12)]' : ''}
            />

            <div className="mt-2.5 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  id="scanner-detected-pill"
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono"
                >
                  {detectedBadge}
                </span>
                {hasUpiId && upiMatch && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-slate-800 border border-slate-700 text-cyan-300">
                    {upiMatch}
                  </span>
                )}
              </div>

              <span
                aria-live="polite"
                className="text-xs font-mono transition-colors"
                style={{ color: charColor }}
              >
                {content.length.toLocaleString()} / {MAX.toLocaleString()}
              </span>
            </div>
          </div>

          {/* ── Action Row ────────────────────────────────────── */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
              <Button
                id="scanner-clear-btn"
                type="button"
                variant="ghost"
                onClick={handleClear}
                disabled={isDisabled || (!content && !sender)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <span aria-hidden className="mr-1.5">✕</span> Clear
              </Button>
              <Button
                id="scanner-demo-btn"
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSimulatedDemo}
                disabled={isDisabled}
                className="text-xs border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800 cursor-pointer"
                title="Preview an offline simulated example without calling the live backend"
              >
                Preview Demo (Offline)
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isLoading && (
                <span role="status" aria-live="assertive" className="flex items-center justify-center gap-2 text-xs text-cyan-400 font-mono">
                  <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="animate-spin shrink-0">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" fill="none"/>
                    <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  </svg>
                  Running multi-agent scan…
                </span>
              )}

              <StatefulButton
                id="scanner-submit-btn"
                type="submit"
                status={isLoading ? 'loading' : 'idle'}
                disabled={isDisabled || !content.trim()}
                loadingText="Analyzing Threat…"
                idleText={
                  <>
                    <span aria-hidden className="mr-1.5">⚡</span> Analyze Threat
                  </>
                }
              />
            </div>
          </div>
        </form>
      </GlowingEffect>
    </div>
  );
}

export default ScannerInput;
