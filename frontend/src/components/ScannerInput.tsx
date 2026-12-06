// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  ScannerInput Component
//  Supports:
//   1. Text / URL / UPI / SMS / WhatsApp / Email
//   2. Screenshot / PDF Upload (POST /api/v1/scan/upload)
//   3. Voice / Call Recording (Live Mic or Audio Upload)
// ────────────────────────────────────────────────────────────

import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { Mic, Square, Upload, Image as ImageIcon, MessageSquare } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { GooeyInput } from "@/components/ui/gooey-input";
import { StatefulButton } from "@/components/ui/stateful-button";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { UploadDropzone } from './UploadDropzone';
import {
  scanMessage,
  scanUploadedFile,
  scanAudioRecording,
  getSimulatedDemoResponse,
} from '../lib/api';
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
    id: 'fake-delivery',
    label: 'Fake Delivery',
    icon: '📦',
    payload: {
      content: 'Your India Post international parcel is held at customs. Pay ₹49 clearance fee immediately at https://indiapost-track.top or it will be returned.',
      sender: '+919844556677',
      channel: 'sms',
    },
  },
  {
    id: 'lottery-prize',
    label: 'Lottery & Prize',
    icon: '🎁',
    payload: {
      content: 'Congratulations! You won ₹25,00,000 in the KBC Lucky Draw! Pay ₹4,500 processing fee within 2 hours to claim your prize.',
      sender: '+919123456780',
      channel: 'whatsapp',
    },
  },
  {
    id: 'investment-crypto',
    label: 'Investment & Crypto',
    icon: '📈',
    payload: {
      content: 'VIP Crypto & Stock Signal Group: Guaranteed 300% profit in 7 days! Deposit ₹10,000 minimum via UPI now to double your money.',
      sender: '+918999112233',
      channel: 'whatsapp',
    },
  },
  {
    id: 'digital-arrest',
    label: 'Digital Arrest',
    icon: '🚔',
    payload: {
      content: 'CBI Cyber Crime Notice: A parcel with illegal items was seized in your name. You are under Digital Arrest—stay on WhatsApp video call or transfer ₹50,000 bail immediately.',
      sender: '+917788990011',
      channel: 'whatsapp',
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

const SCREENSHOT_PRESETS = [
  {
    id: 'ss-bank-kyc',
    label: '🏦 Fake Bank KYC Screenshot',
    filename: 'sbi-kyc-sms-screenshot.png',
    sender: '+919876543210',
    channel: 'sms' as Channel,
    lines: [
      'SMS from +919876543210',
      '--------------------------------',
      'URGENT: Your SBI account will be',
      'suspended today. Complete KYC',
      'immediately & share OTP at:',
      'https://sbi-kyc-verify.top',
    ],
    note: 'URGENT: Your SBI account will be suspended today. Complete KYC immediately & share OTP at https://sbi-kyc-verify.top',
  },
  {
    id: 'ss-upi-receipt',
    label: '💳 Fake UPI Receipt Screenshot',
    filename: 'fake-gpay-receipt.png',
    sender: 'refund-support@okaxis',
    channel: 'upi_handle' as Channel,
    lines: [
      'Google Pay',
      'Transaction Successful - Rs. 4,999',
      'Paid to: Support Desk',
      'UPI ID: refund-support@okaxis',
      'Scan QR or approve collect to',
      'receive instant refund.',
    ],
    note: 'Google Pay Transaction Successful Paid to refund-support@okaxis scan QR to receive refund',
  },
];

const VOICE_PRESETS = [
  {
    id: 'vc-digital-arrest',
    label: '🚔 Digital Arrest CBI Call',
    sender: '+917788990011',
    filename: 'digital-arrest-call.wav',
    transcript:
      'Hello, I am calling from CBI Cyber Crime Cell. A parcel with illegal items was seized in your name. You are under Digital Arrest—stay on video call and transfer ₹50,000 bail immediately.',
  },
  {
    id: 'vc-bank-otp',
    label: '🏦 Fake Bank KYC Call',
    sender: '+919876543210',
    filename: 'fake-bank-kyc-call.wav',
    transcript:
      'Sir, your SBI debit card and netbanking will be blocked in 2 hours. Tell me the 6-digit OTP sent to your phone right now to complete your KYC.',
  },
  {
    id: 'vc-electricity',
    label: '⚡ Electricity Disconnection Call',
    sender: '+919812345678',
    filename: 'electricity-threat-call.wav',
    transcript:
      'Your electricity meter will be disconnected tonight at 9:30 PM because your last bill is pending. Pay ₹2,450 immediately via UPI or download AnyDesk.',
  },
];

function createSampleScreenshotFile(lines: string[], filename: string): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 18px monospace';
      lines.forEach((line, idx) => {
        ctx.fillText(line, 28, 56 + idx * 36);
      });
    }
    canvas.toBlob((blob) => {
      resolve(new File([blob ?? new Blob()], filename, { type: 'image/png' }));
    }, 'image/png');
  });
}

function createSampleWavFile(filename: string): File {
  // Valid 1-second 8kHz mono PCM WAV with subtle audible tone
  const sampleRate = 8000;
  const numSamples = sampleRate;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  for (let i = 0; i < numSamples; i++) {
    const sample = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.12;
    view.setInt16(44 + i * 2, sample * 32767, true);
  }
  return new File([buffer], filename, { type: 'audio/wav' });
}

type InputMode = 'text' | 'screenshot' | 'voice';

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
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [content, setContent] = useState('');
  const [sender, setSender] = useState('');
  const [channel, setChannel] = useState<Channel>('sms');
  const [isLoading, setIsLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  // Screenshot / PDF state
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageNote, setImageNote] = useState('');

  // Voice / Call Recording state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [callTranscript, setCallTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      speechRecRef.current?.stop();
    };
  }, [audioPreviewUrl, imagePreviewUrl]);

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
    setInputMode('text');
    setContent(preset.payload.content);
    setSender(preset.payload.sender ?? '');
    setChannel(preset.payload.channel ?? 'sms');
    setActivePreset(preset.id);
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, []);

  // ── Live Mic Recording + Speech-to-Text ───────────────────
  const startRecording = async () => {
    setRecordingError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const recordedFile = new File([blob], 'call-recording.webm', {
          type: blob.type || 'audio/webm',
        });
        setAudioFile(recordedFile);
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioPreviewUrl(URL.createObjectURL(blob));
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      // Optional browser live speech-to-text
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const rec = new SpeechRec() as {
            continuous: boolean;
            interimResults: boolean;
            lang: string;
            onresult: (event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
            onerror: () => void;
            start: () => void;
            stop: () => void;
          };
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-IN';
          rec.onresult = (event) => {
            const full = Array.from(event.results)
              .map((r) => r[0]?.transcript ?? '')
              .join(' ')
              .trim();
            if (full) setCallTranscript(full);
          };
          rec.onerror = () => {};
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // SpeechRecognition optional
        }
      }
    } catch {
      setRecordingError(
        'Microphone access was denied or unavailable. You can upload an audio recording or paste the call transcript below.'
      );
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    speechRecRef.current?.stop();
    setIsRecording(false);
  };

  const handleAudioFileSelected = (file: File | null) => {
    if (!file) return;
    setRecordingError(null);
    if (file.size > 10 * 1024 * 1024) {
      setRecordingError('Audio file exceeds 10MB limit.');
      return;
    }
    setAudioFile(file);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || disabled) return;

    if (inputMode === 'text' && !content.trim()) return;
    if (inputMode === 'screenshot' && !uploadedImage) return;
    if (inputMode === 'voice' && !audioFile && !callTranscript.trim()) return;

    setIsLoading(true);
    onScanStart?.();
    try {
      let result: ScanResponse;
      if (inputMode === 'screenshot' && uploadedImage) {
        result = await scanUploadedFile(uploadedImage, {
          content: imageNote,
          sender,
          channel,
        });
      } else if (inputMode === 'voice') {
        result = await scanAudioRecording(audioFile, {
          sender,
          transcript: callTranscript,
        });
      } else {
        result = await scanMessage({
          content: content.trim(),
          sender: sender.trim() || undefined,
          channel,
        });
      }
      onScanComplete(result, 'LIVE_BACKEND');
    } catch (err) {
      onScanError?.(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulatedDemo = () => {
    const demo = getSimulatedDemoResponse('sbi_kyc');
    setInputMode('text');
    setContent('Your SBI account will be suspended today. Complete your KYC immediately. Share the OTP at https://sbi-kyc-verify.top.');
    setSender('+919876543210');
    setChannel('sms');
    setActivePreset('bank-kyc');
    onScanComplete(demo, 'SIMULATED_DEMO');
  };

  const loadScreenshotPreset = async (preset: (typeof SCREENSHOT_PRESETS)[number]) => {
    const file = await createSampleScreenshotFile(preset.lines, preset.filename);
    setUploadedImage(file);
    setImageNote(preset.note);
    setSender(preset.sender);
    setChannel(preset.channel);
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const loadVoicePreset = (preset: (typeof VOICE_PRESETS)[number]) => {
    const wav = createSampleWavFile(preset.filename);
    setAudioFile(wav);
    setCallTranscript(preset.transcript);
    setSender(preset.sender);
    setRecordingError(null);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(URL.createObjectURL(wav));
  };

  const handleClear = () => {
    setContent('');
    setSender('');
    setActivePreset(null);
    setUploadedImage(null);
    setImageNote('');
    setAudioFile(null);
    setCallTranscript('');
    setRecordingError(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
    textareaRef.current?.focus();
  };

  const isDisabled = disabled || isLoading;
  const canSubmit =
    inputMode === 'text'
      ? Boolean(content.trim())
      : inputMode === 'screenshot'
        ? Boolean(uploadedImage)
        : Boolean(audioFile || callTranscript.trim());

  const hasAnyInput = Boolean(content || sender || uploadedImage || audioFile || callTranscript);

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
                  Scan messages, screenshots, PDFs, or voice call recordings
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

          {/* ── Input Mode Tabs ──────────────────────────────── */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800 w-full sm:w-fit">
            {[
              { id: 'text' as const, label: 'Text / URL', icon: <MessageSquare className="w-3.5 h-3.5" /> },
              { id: 'screenshot' as const, label: 'Screenshot / PDF', icon: <ImageIcon className="w-3.5 h-3.5" /> },
              { id: 'voice' as const, label: 'Voice / Call', icon: <Mic className="w-3.5 h-3.5" /> },
            ].map((tab) => {
              const active = inputMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInputMode(tab.id)}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ── Example Scenario Buttons (Text Mode) ─────────── */}
          {inputMode === 'text' && (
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
          )}

          {/* ── Optional Sender & Channel Row ─────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="scanner-sender" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                {inputMode === 'voice'
                  ? 'Caller Number (Optional)'
                  : 'Sender (Optional — Phone, DLT Header, or Email)'}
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

          {/* ── Mode 1: Text / URL Input ─────────────────────── */}
          {inputMode === 'text' && (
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
          )}

          {/* ── Mode 2: Screenshot / PDF Upload ──────────────── */}
          {inputMode === 'screenshot' && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] mb-2 text-slate-400 uppercase font-bold tracking-wider">
                  Example Screenshots
                </p>
                <div className="flex flex-wrap gap-2">
                  {SCREENSHOT_PRESETS.map((sp) => (
                    <Button
                      key={sp.id}
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isDisabled}
                      onClick={() => loadScreenshotPreset(sp)}
                      className="text-xs bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60 cursor-pointer"
                    >
                      {sp.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                  Message Screenshot or PDF <span className="text-rose-500">*</span>
                </label>
                <UploadDropzone
                  onFileAccepted={(file) => {
                    setUploadedImage(file);
                    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
                    setImagePreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : null);
                  }}
                  disabled={isDisabled}
                />
                {imagePreviewUrl && (
                  <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 p-2 max-w-sm">
                    <img src={imagePreviewUrl} alt="Selected screenshot preview" className="w-full h-auto rounded-lg" />
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="screenshot-note" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                  Optional Context / Text from Screenshot
                </label>
                <input
                  id="screenshot-note"
                  type="text"
                  value={imageNote}
                  onChange={(e) => setImageNote(e.target.value)}
                  disabled={isDisabled}
                  placeholder="Optional: add any extra context or text shown in the screenshot"
                  className="w-full px-3.5 py-2.5 sm:py-2 rounded-lg bg-slate-950/70 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                />
              </div>
            </div>
          )}

          {/* ── Mode 3: Voice / Call Recording ───────────────── */}
          {inputMode === 'voice' && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] mb-2 text-slate-400 uppercase font-bold tracking-wider">
                  Example Voice Call Clips
                </p>
                <div className="flex flex-wrap gap-2">
                  {VOICE_PRESETS.map((vp) => (
                    <Button
                      key={vp.id}
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isDisabled || isRecording}
                      onClick={() => loadVoicePreset(vp)}
                      className="text-xs bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60 cursor-pointer"
                    >
                      {vp.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-100 m-0">
                      Call Voice Recording Scam Detector
                    </p>
                    <p className="text-xs text-slate-400 m-0 mt-0.5">
                      Record a suspicious call live or upload a call audio file (.mp3, .wav, .m4a, .ogg, .webm).
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={isDisabled}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500/25 cursor-pointer transition-colors"
                    >
                      <Mic className="w-4 h-4" />
                      <span>Start Live Call Recording</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white animate-pulse cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Stop Recording</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    disabled={isDisabled || isRecording}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{audioFile ? audioFile.name : 'Upload Audio File'}</span>
                  </button>

                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                    className="hidden"
                    onChange={(e) => handleAudioFileSelected(e.target.files?.[0] ?? null)}
                  />
                </div>

                {audioPreviewUrl && (
                  <audio controls src={audioPreviewUrl} className="w-full h-9" />
                )}

                {recordingError && (
                  <p role="alert" className="text-xs text-rose-400 m-0">
                    {recordingError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="call-transcript" className="block mb-1.5 text-[11px] font-semibold tracking-wide uppercase text-slate-400">
                  Call Transcript (Auto-filled from Live Mic or Editable)
                </label>
                <textarea
                  id="call-transcript"
                  rows={3}
                  value={callTranscript}
                  onChange={(e) => setCallTranscript(e.target.value)}
                  disabled={isDisabled}
                  placeholder="Speak or play the call audio while recording, or paste what the caller said (e.g., 'I am calling from CBI, you are under digital arrest, share OTP or pay ₹50,000')…"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                />
              </div>
            </div>
          )}

          {/* ── Action Row ────────────────────────────────────── */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
              <Button
                id="scanner-clear-btn"
                type="button"
                variant="ghost"
                onClick={handleClear}
                disabled={isDisabled || !hasAnyInput}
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
                disabled={isDisabled || !canSubmit}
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
